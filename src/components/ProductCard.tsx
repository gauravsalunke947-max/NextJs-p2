import Link from 'next/link'
import React from 'react'
import type { Brand, Media, Product } from '@/payload-types'

export function ProductCard({ product }: { product: Product }) {
  const firstImage =
    Array.isArray(product.images) && product.images.length > 0
      ? (product.images[0] as Media)
      : null
  const brand = product.brand && typeof product.brand === 'object' ? (product.brand as Brand) : null

  return (
    <Link href={`/products/${product.slug}`} className="card">
      {firstImage?.url ? (
        <img src={firstImage.url} alt={firstImage.alt || product.title} className="product-img" />
      ) : (
        <div className="product-placeholder">No Image</div>
      )}
      <div className="card-body">
        {brand && <span className="badge">{brand.name}</span>}
        <h3 style={{ margin: '4px 0', fontSize: '1.05rem' }}>{product.title}</h3>
        <div className="price-row" style={{ marginTop: 'auto' }}>
          <span className="price">${product.price.toFixed(2)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="compare-price">${product.compareAtPrice.toFixed(2)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
