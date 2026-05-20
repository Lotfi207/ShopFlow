'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { productApi } from '@/lib/api'
import { Product } from '@/types'
import { formatPrice } from '@/lib/utils'
import { useCartStore } from '@/store'
import { ShoppingCart, ArrowLeft, CheckCircle, Package, Truck, Shield, Plus, Minus } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const addItem = useCartStore((s) => s.addItem)

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!slug) return
    productApi.get(slug)
      .then(({ data }) => setProduct(data.product))
      .catch(() => router.push('/shop'))
      .finally(() => setLoading(false))
  }, [slug])

  const handleAddToCart = () => {
    if (!product || product.stock === 0) return
    addItem(product, quantity)
    setAdded(true)
    toast.success(`${product.name} ajouté au panier !`)
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="skeleton h-96 rounded-2xl" />
          <div className="space-y-4">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-8 w-3/4" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-10 w-32 mt-4" />
            <div className="skeleton h-12 w-full mt-2 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) return null

  const inStock = product.stock > 0
  const lowStock = product.stock > 0 && product.stock <= 5

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-8">
        <Link href="/" className="hover:text-gray-600">Accueil</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-gray-600">Boutique</Link>
        <span>/</span>
        {product.category && (
          <>
            <span className="hover:text-gray-600">{product.category.name}</span>
            <span>/</span>
          </>
        )}
        <span className="text-gray-700 truncate max-w-xs">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl h-96 flex items-center justify-center text-8xl relative overflow-hidden">
          🛍️
          {!inStock && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
              <span className="badge bg-red-100 text-red-600 text-sm px-4 py-2">Rupture de stock</span>
            </div>
          )}
        </div>

        {/* Infos */}
        <div>
          {/* Vendeur + catégorie */}
          <div className="flex items-center gap-2 mb-3">
            {product.category && (
              <span className="badge bg-gray-100 text-gray-500 text-xs">{product.category.name}</span>
            )}
            <div className="flex items-center gap-1 text-sm text-gray-400">
              <span>{product.vendor.shopName}</span>
              {product.vendor.isVerified && (
                <CheckCircle size={13} className="text-brand-500" />
              )}
            </div>
          </div>

          {/* Titre */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">{product.name}</h1>

          {/* Prix */}
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-4xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            <span className="text-sm text-brand-600 font-medium">TVA incluse</span>
          </div>

          {/* Stock */}
          <div className="mb-6">
            {!inStock && (
              <span className="text-sm text-red-500 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500" /> Rupture de stock
              </span>
            )}
            {lowStock && (
              <span className="text-sm text-amber-600 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> Plus que {product.stock} en stock
              </span>
            )}
            {inStock && !lowStock && (
              <span className="text-sm text-green-600 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500" /> En stock ({product.stock} disponibles)
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>

          {/* Quantité + CTA */}
          {inStock && (
            <div className="flex items-center gap-4 mb-6">
              {/* Sélecteur quantité */}
              <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center font-semibold text-gray-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Bouton ajouter */}
              <button
                onClick={handleAddToCart}
                className={`flex-1 btn py-3 text-base font-semibold transition-all ${
                  added
                    ? 'bg-green-500 text-white'
                    : 'btn-primary'
                }`}
              >
                <ShoppingCart size={18} />
                {added ? 'Ajouté !' : `Ajouter au panier — ${formatPrice(product.price * quantity)}`}
              </button>
            </div>
          )}

          {/* Garanties */}
          <div className="grid grid-cols-3 gap-3 pt-6 border-t border-gray-100">
            {[
              { icon: Truck,   label: 'Livraison rapide',   sub: 'Sous 2-3 jours' },
              { icon: Shield,  label: 'Paiement sécurisé',  sub: 'Via Stripe' },
              { icon: Package, label: 'Retour gratuit',     sub: 'Sous 30 jours' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="text-center">
                <div className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center mx-auto mb-1.5">
                  <Icon size={16} className="text-gray-500" />
                </div>
                <p className="text-xs font-medium text-gray-700">{label}</p>
                <p className="text-xs text-gray-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Retour boutique */}
      <div className="mt-12 pt-8 border-t border-gray-100">
        <Link href="/shop" className="btn-ghost text-sm text-gray-500 flex items-center gap-2 w-fit">
          <ArrowLeft size={16} /> Retour à la boutique
        </Link>
      </div>
    </div>
  )
}
