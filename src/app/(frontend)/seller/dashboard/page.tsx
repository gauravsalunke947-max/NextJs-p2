import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import React from 'react'
import { SellerDashboardClient } from '@/components/SellerDashboardClient'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export default async function SellerDashboardPage() {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
    redirect('/login')
  }

  const payload = await getPayload({ config })
  const isAdmin = user.role === 'admin'

  const [productsRes, ordersRes, categoriesRes, brandsRes] = await Promise.all([
    payload.find({
      collection: 'products',
      where: isAdmin ? undefined : { seller: { equals: user.id } },
      sort: '-createdAt',
      limit: 50,
    }),
    payload.find({
      collection: 'orders',
      where: isAdmin ? undefined : { 'items.seller': { equals: user.id } },
      sort: '-createdAt',
      limit: 50,
    }),
    payload.find({ collection: 'categories', limit: 50 }),
    payload.find({ collection: 'brands', limit: 50 }),
  ])

  return (
    <div className="container">
      <div className="section-header">
        <div>
          <h1 style={{ margin: 0 }}>Seller Dashboard</h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            {user.storeName || user.name} ({user.role})
          </p>
        </div>
      </div>

      <SellerDashboardClient
        products={productsRes.docs}
        orders={ordersRes.docs}
        categories={categoriesRes.docs}
        brands={brandsRes.docs}
      />
    </div>
  )
}
