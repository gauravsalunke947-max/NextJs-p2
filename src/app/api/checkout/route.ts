import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

interface CheckoutItemInput {
  productId: number
  quantity: number
  variantName?: string
}

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: req.headers })

    if (!user) {
      return NextResponse.json({ error: 'Please sign in to place an order.' }, { status: 401 })
    }

    const body = await req.json()
    const itemsInput: CheckoutItemInput[] = body?.items || []
    const shippingAddress = body?.shippingAddress

    if (!Array.isArray(itemsInput) || itemsInput.length === 0) {
      return NextResponse.json({ error: 'Cart is empty.' }, { status: 400 })
    }
    if (!shippingAddress?.fullName || !shippingAddress?.street || !shippingAddress?.city) {
      return NextResponse.json({ error: 'Shipping address is incomplete.' }, { status: 400 })
    }

    const verifiedItems: {
      product: number
      seller: number
      title: string
      variantName?: string
      priceAtPurchase: number
      quantity: number
    }[] = []

    // Verify product prices, sellers, and stock on the server
    for (const item of itemsInput) {
      const product = await payload.findByID({
        collection: 'products',
        id: item.productId,
        depth: 0,
      })

      if (!product || product.status !== 'published') {
        return NextResponse.json(
          { error: `Product #${item.productId} is unavailable.` },
          { status: 400 },
        )
      }

      const variant = item.variantName
        ? product.variants?.find((v) => v.name === item.variantName)
        : undefined
      const unitPrice = variant?.price ?? product.price
      const availableStock = variant?.stock ?? product.stock

      if (product.trackInventory && availableStock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.title}.` },
          { status: 400 },
        )
      }

      const sellerId =
        typeof product.seller === 'object' && product.seller ? product.seller.id : product.seller

      verifiedItems.push({
        product: product.id,
        seller: sellerId,
        title: product.title,
        variantName: item.variantName,
        priceAtPurchase: unitPrice,
        quantity: Math.max(1, item.quantity),
      })

      if (product.trackInventory) {
        await payload.update({
          collection: 'products',
          id: product.id,
          data: {
            stock: Math.max(0, product.stock - item.quantity),
          },
          overrideAccess: true,
        })
      }
    }

    const totalAmount = verifiedItems.reduce(
      (sum, i) => sum + i.priceAtPurchase * i.quantity,
      0,
    )

    const order = await payload.create({
      collection: 'orders',
      data: {
        orderNumber: `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        buyer: user.id,
        items: verifiedItems,
        shippingAddress,
        totalAmount,
        paymentStatus: 'pending',
        orderStatus: 'processing',
      },
      overrideAccess: true,
    })

    // Optional Stripe Checkout integration when STRIPE_SECRET_KEY is configured
    const stripeKey = process.env.STRIPE_SECRET_KEY
    if (stripeKey) {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      const params = new URLSearchParams()
      params.append('mode', 'payment')
      params.append('success_url', `${siteUrl}/orders?success=1`)
      params.append('cancel_url', `${siteUrl}/cart?canceled=1`)
      params.append('metadata[orderId]', String(order.id))

      verifiedItems.forEach((item, idx) => {
        params.append(`line_items[${idx}][price_data][currency]`, 'usd')
        params.append(`line_items[${idx}][price_data][product_data][name]`, item.title)
        params.append(
          `line_items[${idx}][price_data][unit_amount]`,
          String(Math.round(item.priceAtPurchase * 100)),
        )
        params.append(`line_items[${idx}][quantity]`, String(item.quantity))
      })

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      })

      if (stripeRes.ok) {
        const session = await stripeRes.json()
        await payload.update({
          collection: 'orders',
          id: order.id,
          data: { paymentIntentId: session.id },
          overrideAccess: true,
        })
        return NextResponse.json({ orderId: order.id, checkoutUrl: session.url })
      }
    }

    return NextResponse.json({ orderId: order.id })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Checkout error' },
      { status: 500 },
    )
  }
}
