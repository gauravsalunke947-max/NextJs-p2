import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import React from 'react'
import { ProductCard } from '@/components/ProductCard'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config })

  const [productsRes, categoriesRes] = await Promise.all([
    payload.find({
      collection: 'products',
      where: { status: { equals: 'published' } },
      limit: 6,
      sort: '-createdAt',
      depth: 1,
    }),
    payload.find({
      collection: 'categories',
      limit: 8,
    }),
  ])

  return (
    <div className="container">
      <section className="hero">
        <h1>Multi-Vendor Marketplace</h1>
        <p>
          Discover products from verified sellers, manage your own storefront, and track orders in
          real time — powered by Payload CMS and Vercel Neon.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link href="/products" className="btn-primary">
            Browse Products
          </Link>
          <Link href="/register" className="btn-secondary">
            Become a Seller
          </Link>
        </div>
      </section>

      {categoriesRes.docs.length > 0 && (
        <section style={{ marginBottom: '40px' }}>
          <div className="section-header">
            <h2>Categories</h2>
            <Link href="/products" className="muted">
              View all →
            </Link>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {categoriesRes.docs.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className="btn-secondary btn-sm"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-header">
          <h2>Latest Products</h2>
          <Link href="/products" className="muted">
            Shop all →
          </Link>
        </div>
        {productsRes.docs.length === 0 ? (
          <div className="card">
            <div className="card-body">
              <p className="muted" style={{ margin: 0 }}>
                No published products yet. Sign in as an admin or seller to add your first product!
              </p>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {productsRes.docs.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
