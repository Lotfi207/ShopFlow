'use client'

import { useState, useEffect, useCallback } from 'react'
import { productApi } from '@/lib/api'
import { Product } from '@/types'

interface UseProductsOptions {
  page?: number
  limit?: number
  search?: string
  categoryId?: string
  sortBy?: string
}

interface UseProductsReturn {
  products: Product[]
  loading: boolean
  error: string | null
  pagination: { page: number; pages: number; total: number } | null
  refetch: () => void
}

export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState<{ page: number; pages: number; total: number } | null>(null)

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await productApi.list(options)
      setProducts(data.products)
      setPagination(data.pagination)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors du chargement des produits')
    } finally {
      setLoading(false)
    }
  }, [options.page, options.search, options.categoryId, options.sortBy])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  return { products, loading, error, pagination, refetch: fetchProducts }
}

// Hook pour un seul produit par slug
export function useProduct(slug: string) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    productApi.get(slug)
      .then(({ data }) => setProduct(data.product))
      .catch((err) => setError(err.response?.data?.error || 'Produit introuvable'))
      .finally(() => setLoading(false))
  }, [slug])

  return { product, loading, error }
}
