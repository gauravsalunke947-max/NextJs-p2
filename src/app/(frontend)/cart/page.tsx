'use client'

import Link from 'next/link'
import React from 'react'
import { useCart } from '@/components/CartContext'

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart()

  return (
    <div className="container">
      <div className="section-header">
        <h1>Shopping Cart</h1>
        <Link href="/products" className="muted">
          Continue Shopping →
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="card">
          <div className="card-body">
            <p className="muted" style={{ margin: 0 }}>
              Your cart is empty.
            </p>
            <div style={{ marginTop: '12px' }}>
              <Link href="/products" className="btn-primary">
                Browse Products
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="stack">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variantName || ''}`} className="card">
                <div className="card-body row-between">
                  <div>
                    <Link href={`/products/${item.slug}`} style={{ fontWeight: 600 }}>
                      {item.title}
                    </Link>
                    {item.variantName && (
                      <div className="muted" style={{ fontSize: '0.85rem' }}>
                        Variant: {item.variantName}
                      </div>
                    )}
                    <div className="muted" style={{ fontSize: '0.9rem' }}>
                      ${item.price.toFixed(2)} each
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQuantity(item.productId, Number(e.target.value), item.variantName)
                      }
                      style={{ width: '72px' }}
                    />
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      onClick={() => removeItem(item.productId, item.variantName)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-body stack">
              <h2 style={{ margin: 0 }}>Order Summary</h2>
              <div className="row-between">
                <span className="muted">Subtotal</span>
                <strong style={{ fontSize: '1.25rem' }}>${subtotal.toFixed(2)}</strong>
              </div>
              <Link href="/checkout" className="btn-primary">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
