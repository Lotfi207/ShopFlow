'use client'

import { useProducts } from '@/hooks/useProducts'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  search?: string
  categoryId?: string
  limit?: number
  page?: number
}

function ProductSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton h-52 w-full rounded-none" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-3/4" />
        <div className="flex justify-between items-center pt-2">
          <div className="skeleton h-6 w-16" />
          <div className="skeleton h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

export function ProductGrid({ search, categoryId, limit = 12, page = 1 }: ProductGridProps) {
  const { products, loading, error } = useProducts({ search, categoryId, limit, page })

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: limit > 8 ? 8 : limit }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-lg mb-2">⚠️ Impossible de charger les produits</p>
        <p className="text-sm">{error}</p>
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-4xl mb-3">🔍</p>
        <p className="text-lg font-medium text-gray-600 mb-1">Aucun produit trouvé</p>
        <p className="text-sm">Essaie avec d'autres mots-clés</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
