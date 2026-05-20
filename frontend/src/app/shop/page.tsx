'use client'

import { useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { ProductGrid } from '@/components/shop/ProductGrid'

export default function ShopPage() {
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(1)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearch(searchInput)
    setPage(1)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Boutique</h1>
        <p className="text-gray-500">Découvrez tous nos produits</p>
      </div>

      {/* Barre de recherche */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="input pl-10"
          />
        </div>
        <button type="submit" className="btn-primary px-5">
          Rechercher
        </button>
      </form>

      {/* Résultats */}
      {search && (
        <p className="text-sm text-gray-500 mb-6">
          Résultats pour <span className="font-medium text-gray-800">"{search}"</span>
          <button
            onClick={() => { setSearch(''); setSearchInput('') }}
            className="ml-2 text-brand-600 hover:underline"
          >
            Effacer
          </button>
        </p>
      )}

      <ProductGrid search={search} page={page} limit={12} />
    </div>
  )
}
