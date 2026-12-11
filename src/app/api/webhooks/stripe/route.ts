import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * Stripe webhook handler for checkout.session.completed events.
 * For production, verify the Stripe-Signature header using STRIPE_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  try {
    const event = await req.json()
    if (event?.type === 'checkout.session.completed') {
      const orderId = event?.data?.object?.metadata?.orderId
      if (orderId) {
        const payload = await getPayload({ config })
        await payload.update({
          collection: 'orders',
          id: Number(orderId),
          data: {
            paymentStatus: 'paid',
          },
          overrideAccess: true,
        })
      }
    }
    return NextResponse.json({ received: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Webhook error' },
      { status: 400 },
    )
  }
}
