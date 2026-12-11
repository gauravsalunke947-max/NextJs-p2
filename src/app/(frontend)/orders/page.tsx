import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import React from 'react'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export default async function OrdersPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/login')
  }

  const payload = await getPayload({ config })
  const ordersRes = await payload.find({
    collection: 'orders',
    where: { buyer: { equals: user.id } },
    sort: '-createdAt',
    limit: 50,
  })

  return (
    <div className="container">
      <div className="section-header">
        <h1>My Orders</h1>
        <Link href="/products" className="btn-secondary btn-sm">
          Shop More
        </Link>
      </div>

      {ordersRes.docs.length === 0 ? (
        <div className="card">
          <div className="card-body">
            <p className="muted" style={{ margin: 0 }}>
              You haven&apos;t placed any orders yet.
            </p>
          </div>
        </div>
      ) : (
        <div className="stack">
          {ordersRes.docs.map((order) => (
            <div key={order.id} className="card">
              <div className="card-body stack">
                <div className="row-between">
                  <strong>{order.orderNumber}</strong>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span className="badge badge-warning">{order.paymentStatus}</span>
                    <span className="badge badge-success">{order.orderStatus}</span>
                  </div>
                </div>
                <div className="stack" style={{ gap: '6px' }}>
                  {order.items?.map((item, idx) => (
                    <div key={item.id || idx} className="row-between muted" style={{ fontSize: '0.9rem' }}>
                      <span>
                        {item.title} {item.variantName ? `(${item.variantName})` : ''} × {item.quantity}
                      </span>
                      <span>${(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="row-between">
                  <span className="muted" style={{ fontSize: '0.85rem' }}>
                    Placed {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <strong>Total: ${order.totalAmount.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
