'use client'

import Link from 'next/link'
import { ShoppingCart, Star, CheckCircle } from 'lucide-react'
import { Product } from '@/types'
import { formatPrice } from '@/lib/utils'
import { useCartStore } from '@/store'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault() // Ne pas naviguer vers la page produit
    if (product.stock === 0) return
    addItem(product)
    toast.success(`${product.name} ajouté au panier !`)
  }

  return (
    <Link href={`/shop/${product.slug}`} className="group card overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Image */}
      <div className="relative h-52 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center text-5xl">
        🛍️
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="badge bg-red-100 text-red-600 text-sm font-medium px-3 py-1">Rupture de stock</span>
          </div>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <div className="absolute top-3 right-3">
            <span className="badge bg-amber-50 text-amber-700">Plus que {product.stock}</span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-4">
        {/* Vendeur */}
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-1.5">
          <span>{product.vendor.shopName}</span>
          {product.vendor.isVerified && (
            <CheckCircle size={11} className="text-brand-500" />
          )}
        </div>

        {/* Nom */}
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1 group-hover:text-brand-600 transition-colors line-clamp-2">
          {product.name}
        </h3>

        {/* Catégorie */}
        {product.category && (
          <span className="badge bg-gray-100 text-gray-500 text-xs mb-3">
            {product.category.name}
          </span>
        )}

        {/* Prix + CTA */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(product.price)}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="btn-primary text-xs px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={14} />
            Ajouter
          </button>
        </div>
      </div>
    </Link>
  )
}
