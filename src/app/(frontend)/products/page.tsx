import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import React from 'react'
import { ProductCard } from '@/components/ProductCard'

export const dynamic = 'force-dynamic'

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; brand?: string }>
}) {
  const params = await searchParams
  const payload = await getPayload({ config })

  const where: Where = {
    status: { equals: 'published' },
  }

  if (params.q) {
    where.title = { like: params.q }
  }
  if (params.category) {
    where.categories = { in: [Number(params.category)] }
  }
  if (params.brand) {
    where.brand = { equals: Number(params.brand) }
  }

  const [productsRes, categoriesRes, brandsRes] = await Promise.all([
    payload.find({
      collection: 'products',
      where,
      limit: 24,
      sort: '-createdAt',
      depth: 1,
    }),
    payload.find({ collection: 'categories', limit: 50 }),
    payload.find({ collection: 'brands', limit: 50 }),
  ])

  return (
    <div className="container">
      <div className="section-header">
        <h2>Shop Products</h2>
        <span className="muted">{productsRes.totalDocs} items</span>
      </div>

      <form method="GET" className="filter-bar">
        <input
          type="text"
          name="q"
          defaultValue={params.q || ''}
          placeholder="Search products..."
        />
        <select name="category" defaultValue={params.category || ''}>
          <option value="">All Categories</option>
          {categoriesRes.docs.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select name="brand" defaultValue={params.brand || ''}>
          <option value="">All Brands</option>
          {brandsRes.docs.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary">
          Filter
        </button>
      </form>

      {productsRes.docs.length === 0 ? (
        <p className="muted">No products match your filters.</p>
      ) : (
        <div className="grid-3">
          {productsRes.docs.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
