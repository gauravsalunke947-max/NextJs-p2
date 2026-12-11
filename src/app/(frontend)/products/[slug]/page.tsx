import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import React from 'react'
import { ProductDetailClient } from '@/components/ProductDetailClient'
import { getCurrentUser } from '@/lib/auth'
import type { Brand, Category, Media, User } from '@/payload-types'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const user = await getCurrentUser()

  const productRes = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })

  const product = productRes.docs[0]
  if (!product) {
    notFound()
  }

  const reviewsRes = await payload.find({
    collection: 'reviews',
    where: { product: { equals: product.id } },
    sort: '-createdAt',
    depth: 1,
  })

  const images = (product.images as Media[] | undefined) ?? []
  const brand = product.brand && typeof product.brand === 'object' ? (product.brand as Brand) : null
  const categories = (product.categories as Category[] | undefined) ?? []
  const seller =
    product.seller && typeof product.seller === 'object' ? (product.seller as User) : null

  return (
    <div className="container">
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="stack">
          {images.length > 0 && images[0]?.url ? (
            <img
              src={images[0].url}
              alt={images[0].alt || product.title}
              style={{
                width: '100%',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                maxHeight: '460px',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div className="product-placeholder" style={{ height: '380px', borderRadius: 'var(--radius)' }}>
              No Product Image
            </div>
          )}
        </div>

        <div className="stack">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {brand && <span className="badge">{brand.name}</span>}
            {categories.map((cat) =>
              typeof cat === 'object' ? (
                <span key={cat.id} className="badge">
                  {cat.name}
                </span>
              ) : null,
            )}
          </div>
          <h1 style={{ margin: 0, fontSize: '2rem' }}>{product.title}</h1>
          {seller && (
            <p className="muted" style={{ margin: 0 }}>
              Sold by: <strong>{seller.storeName || seller.name}</strong>
            </p>
          )}
          <ProductDetailClient product={product} user={user} />
        </div>
      </div>

      <section style={{ marginTop: '48px' }}>
        <h2>Customer Reviews ({reviewsRes.totalDocs})</h2>
        {reviewsRes.docs.length === 0 ? (
          <p className="muted">No reviews yet.</p>
        ) : (
          <div className="stack">
            {reviewsRes.docs.map((rev) => {
              const buyer =
                rev.buyer && typeof rev.buyer === 'object' ? (rev.buyer as User) : null
              return (
                <div key={rev.id} className="card">
                  <div className="card-body">
                    <div className="row-between">
                      <strong>{buyer?.name || 'Customer'}</strong>
                      <span className="badge badge-success">{rev.rating} / 5</span>
                    </div>
                    {rev.comment && <p style={{ margin: 0 }}>{rev.comment}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
