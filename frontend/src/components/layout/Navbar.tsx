'use client'

import Link from 'next/link'
import { ShoppingCart, User, LayoutDashboard, LogOut } from 'lucide-react'
import { useAuthStore, useCartStore } from '@/store'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const totalItems = useCartStore((s) => s.totalItems)
  const openCart = useCartStore((s) => s.openCart)
  const router = useRouter()

  // Fix hydration : ne pas afficher le badge côté SSR
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="font-bold text-xl text-brand-600 tracking-tight">
          Shop<span className="text-gray-900">Flow</span>
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link href="/shop" className="hover:text-gray-900 transition-colors">Boutique</Link>
          {isAuthenticated && user?.role === 'VENDOR' && (
            <Link href="/dashboard" className="hover:text-gray-900 transition-colors flex items-center gap-1.5">
              <LayoutDashboard size={15} /> Dashboard
            </Link>
          )}
          {isAuthenticated && user?.role === 'ADMIN' && (
            <Link href="/dashboard" className="hover:text-gray-900 transition-colors flex items-center gap-1.5">
              <LayoutDashboard size={15} /> Admin
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Panier */}
          <button
            onClick={openCart}
            className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Ouvrir le panier"
          >
            <ShoppingCart size={20} className="text-gray-700" />
            {mounted && totalItems() > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {totalItems() > 9 ? '9+' : totalItems()}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/orders" className="btn-ghost text-sm px-3 py-2 hidden md:flex">
                Mes commandes
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-sm px-3 py-2 flex items-center gap-1.5">
                <LogOut size={14} /> Déconnexion
              </button>
            </div>
          ) : (
            <Link href="/auth" className="btn-primary text-sm px-4 py-2">
              <User size={15} /> Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
