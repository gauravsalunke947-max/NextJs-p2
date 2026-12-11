'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from './CartContext'
import type { Media, Product, User } from '@/payload-types'

export function ProductDetailClient({
  product,
  user,
}: {
  product: Product
  user: User | null
}) {
  const { addItem } = useCart()
  const router = useRouter()
  const variants = product.variants ?? []
  const [selectedVariant, setSelectedVariant] = useState<string>(variants[0]?.name || '')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  // Review state
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewMsg, setReviewMsg] = useState<string | null>(null)
  const [submittingReview, setSubmittingReview] = useState(false)

  const activeVariant = variants.find((v) => v.name === selectedVariant)
  const activePrice = activeVariant?.price ?? product.price
  const firstImage =
    Array.isArray(product.images) && product.images.length > 0
      ? (product.images[0] as Media)
      : null
  const sellerId =
    typeof product.seller === 'object' && product.seller ? product.seller.id : (product.seller as number)

  const handleAddToCart = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price: activePrice,
        sellerId,
        variantName: selectedVariant || undefined,
        imageUrl: firstImage?.url || undefined,
      },
      quantity,
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingReview(true)
    setReviewMsg(null)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: product.id,
          rating: Number(rating),
          comment,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.errors?.[0]?.message || 'Failed to submit review')
      }
      setComment('')
      setReviewMsg('Review submitted!')
      router.refresh()
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Error submitting review')
    } finally {
      setSubmittingReview(false)
    }
  }

  return (
    <div className="stack">
      <div className="price-row">
        <span className="price" style={{ fontSize: '1.6rem' }}>
          ${activePrice.toFixed(2)}
        </span>
        {product.compareAtPrice && product.compareAtPrice > activePrice && (
          <span className="compare-price">${product.compareAtPrice.toFixed(2)}</span>
        )}
      </div>

      <p className="muted" style={{ margin: 0 }}>
        Stock: {activeVariant?.stock ?? product.stock} available
      </p>

      {variants.length > 0 && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="variant">Variant</label>
          <select
            id="variant"
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
          >
            {variants.map((v) => (
              <option key={v.id || v.name} value={v.name}>
                {v.name} {v.price ? `($${v.price.toFixed(2)})` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <input
          type="number"
          min={1}
          max={Math.max(1, activeVariant?.stock ?? product.stock)}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          style={{ width: '90px' }}
        />
        <button
          type="button"
          className="btn-primary"
          onClick={handleAddToCart}
          disabled={(activeVariant?.stock ?? product.stock) <= 0}
        >
          {(activeVariant?.stock ?? product.stock) <= 0
            ? 'Out of Stock'
            : added
              ? 'Added to Cart!'
              : 'Add to Cart'}
        </button>
      </div>

      <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '16px 0' }} />

      <div>
        <h3 style={{ marginTop: 0 }}>Leave a Review</h3>
        {!user ? (
          <p className="muted">Please log in to leave a review.</p>
        ) : (
          <form onSubmit={handleReviewSubmit} className="stack">
            {reviewMsg && <div className="alert-success">{reviewMsg}</div>}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="rating">Rating (1–5)</label>
              <select
                id="rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="comment">Comment</label>
              <textarea
                id="comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product..."
              />
            </div>
            <button type="submit" className="btn-secondary" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
