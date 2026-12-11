import React from 'react'
import './styles.css'
import { CartProvider } from '@/components/CartContext'
import { Navbar } from '@/components/Navbar'
import { getCurrentUser } from '@/lib/auth'

export const metadata = {
  description: 'Multi-vendor e-commerce platform powered by Payload CMS & Neon Postgres.',
  title: 'MarketHub — E-Commerce Platform',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props
  const user = await getCurrentUser()

  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar user={user} />
          <main className="main-content">{children}</main>
        </CartProvider>
      </body>
    </html>
  )
}
