'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { useCart } from '@/components/CartContext'

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const router = useRouter()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [country, setCountry] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          shippingAddress: {
            fullName,
            phone,
            street,
            city,
            state,
            postalCode,
            country,
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || 'Checkout failed. Make sure you are signed in.')
      }

      clearCart()
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
        return
      }
      router.push('/orders')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <h1>Checkout</h1>
        <p className="muted">Your cart is empty.</p>
        <Link href="/products" className="btn-primary">
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="container">
      <h1 style={{ marginTop: 0 }}>Checkout</h1>
      {error && <div className="alert-error">{error}</div>}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={handleCheckout} className="card">
          <div className="card-body">
            <h2 style={{ marginTop: 0 }}>Shipping Address</h2>
            <div className="form-group">
              <label>Full Name</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Street Address</label>
              <input required value={street} onChange={(e) => setStreet(e.target.value)} />
            </div>
            <div className="grid-2" style={{ gap: '12px' }}>
              <div className="form-group">
                <label>City</label>
                <input required value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="form-group">
                <label>State</label>
                <input required value={state} onChange={(e) => setState(e.target.value)} />
              </div>
            </div>
            <div className="grid-2" style={{ gap: '12px' }}>
              <div className="form-group">
                <label>Postal Code</label>
                <input required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Country</label>
                <input required value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Placing Order...' : `Place Order ($${subtotal.toFixed(2)})`}
            </button>
          </div>
        </form>

        <div className="card">
          <div className="card-body stack">
            <h2 style={{ margin: 0 }}>Items ({items.length})</h2>
            {items.map((item) => (
              <div key={`${item.productId}-${item.variantName || ''}`} className="row-between">
                <span>
                  {item.title} {item.variantName ? `(${item.variantName})` : ''} × {item.quantity}
                </span>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
            <hr style={{ border: 0, borderTop: '1px solid var(--border)' }} />
            <div className="row-between">
              <strong>Total</strong>
              <strong style={{ fontSize: '1.25rem' }}>${subtotal.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
