'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import type { Brand, Category, Order, Product } from '@/payload-types'

export function SellerDashboardClient({
  products,
  orders,
  categories,
  brands,
}: {
  products: Product[]
  orders: Order[]
  categories: Category[]
  brands: Brand[]
}) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('10')
  const [categoryId, setCategoryId] = useState('')
  const [brandId, setBrandId] = useState('')
  const [status, setStatus] = useState<'published' | 'draft'>('published')
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    setMsg(null)
    setCreating(true)
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          price: Number(price),
          stock: Number(stock),
          status,
          categories: categoryId ? [Number(categoryId)] : [],
          brand: brandId ? Number(brandId) : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.errors?.[0]?.message || 'Failed to create product')
      }
      setTitle('')
      setPrice('')
      setStock('10')
      setMsg('Product created!')
      router.refresh()
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to create product')
    } finally {
      setCreating(false)
    }
  }

  const handleToggleStatus = async (product: Product) => {
    const nextStatus = product.status === 'published' ? 'draft' : 'published'
    await fetch(`/api/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    })
    router.refresh()
  }

  const handleUpdateOrderStatus = async (orderId: number, orderStatus: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderStatus }),
    })
    router.refresh()
  }

  return (
    <div className="stack" style={{ gap: '32px' }}>
      <div className="card">
        <div className="card-body">
          <h2 style={{ marginTop: 0 }}>Add New Product</h2>
          {msg && <div className="alert-success">{msg}</div>}
          {err && <div className="alert-error">{err}</div>}
          <form onSubmit={handleCreateProduct} className="grid-2" style={{ gap: '14px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Product Title</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Stock</label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Brand</label>
              <select value={brandId} onChange={(e) => setBrandId(e.target.value)}>
                <option value="">None</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <button type="submit" className="btn-primary" disabled={creating}>
                {creating ? 'Creating...' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <section>
        <h2>Your Products ({products.length})</h2>
        {products.length === 0 ? (
          <p className="muted">You haven&apos;t listed any products yet.</p>
        ) : (
          <div className="stack">
            {products.map((p) => (
              <div key={p.id} className="card">
                <div className="card-body row-between">
                  <div>
                    <strong>{p.title}</strong>
                    <div className="muted" style={{ fontSize: '0.88rem' }}>
                      ${p.price.toFixed(2)} · Stock: {p.stock}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      className={`badge ${p.status === 'published' ? 'badge-success' : 'badge-warning'}`}
                    >
                      {p.status}
                    </span>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => handleToggleStatus(p)}
                    >
                      {p.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>Incoming Orders ({orders.length})</h2>
        {orders.length === 0 ? (
          <p className="muted">No orders for your products yet.</p>
        ) : (
          <div className="stack">
            {orders.map((order) => (
              <div key={order.id} className="card">
                <div className="card-body row-between">
                  <div>
                    <strong>{order.orderNumber}</strong>
                    <div className="muted" style={{ fontSize: '0.88rem' }}>
                      Total: ${order.totalAmount.toFixed(2)} · Payment: {order.paymentStatus}
                    </div>
                  </div>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                    style={{ width: 'auto' }}
                  >
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
