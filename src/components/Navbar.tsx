'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React from 'react'
import { useCart } from './CartContext'
import type { User } from '@/payload-types'

export function Navbar({ user }: { user: User | null }) {
  const { totalItems } = useCart()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/users/logout', { method: 'POST' })
    router.push('/')
    router.refresh()
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand">
          MarketHub
        </Link>
        <nav className="nav-links">
          <Link href="/products">Shop</Link>
          {user && <Link href="/orders">Orders</Link>}
          {(user?.role === 'seller' || user?.role === 'admin') && (
            <Link href="/seller/dashboard">Seller Dashboard</Link>
          )}
          {user?.role === 'admin' && <Link href="/admin">Admin</Link>}
          <Link href="/cart" className="cart-link">
            Cart ({totalItems})
          </Link>
          {user ? (
            <button type="button" onClick={handleLogout} className="btn-ghost">
              Logout ({user.name || user.email})
            </button>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register" className="btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
