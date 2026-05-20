'use client'

import { useState } from 'react'
import { useCartStore, useAuthStore } from '@/store'
import { formatPrice } from '@/lib/utils'
import { orderApi, stripeApi } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Trash2, ArrowRight, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import Link from 'next/link'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalAmount, clearCart } = useCartStore()
  const { isAuthenticated } = useAuthStore()
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState({
    line1: '',
    city: '',
    postalCode: '',
    country: 'FR',
  })

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast.error('Connecte-toi pour passer commande')
      router.push('/auth')
      return
    }

    // Validation adresse
    if (!address.line1 || !address.city || !address.postalCode) {
      toast.error('Remplis ton adresse de livraison')
      return
    }

    try {
      setLoading(true)

      // 1. Créer la commande en base
      const orderPayload = {
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        shippingAddress: address,
      }
      const { data: orderData } = await orderApi.create(orderPayload)
      const orderId = orderData.order.id

      // 2. Créer la session Stripe
      const { data: stripeData } = await stripeApi.createCheckoutSession(orderId)

      // 3. Vider le panier et rediriger vers Stripe
      clearCart()
      window.location.href = stripeData.url

    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la commande')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingBag size={32} className="text-gray-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Ton panier est vide</h1>
        <p className="text-gray-500 mb-8">Ajoute des produits pour commencer tes achats</p>
        <Link href="/shop" className="btn-primary">Explorer la boutique</Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Mon panier</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Articles */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product.id} className="card p-5 flex gap-5">
              <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-3xl shrink-0">
                🛍️
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{item.product.name}</p>
                <p className="text-xs text-gray-400 mt-0.5 mb-3">{item.product.vendor.shopName}</p>
                <div className="flex items-center gap-3">
                  <select
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.product.id, Number(e.target.value))}
                    className="input w-20 py-1.5 text-sm"
                  >
                    {Array.from({ length: Math.min(item.product.stock, 10) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-bold text-gray-900 text-lg">
                  {formatPrice(item.product.price * item.quantity)}
                </p>
                <p className="text-xs text-gray-400">{formatPrice(item.product.price)} / unité</p>
              </div>
            </div>
          ))}
        </div>

        {/* Récapitulatif + adresse */}
        <div className="space-y-5">
          {/* Adresse de livraison */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin size={17} className="text-brand-600" /> Adresse de livraison
            </h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Rue et numéro</label>
                <input
                  className="input text-sm"
                  placeholder="12 rue de la Paix"
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Code postal</label>
                  <input
                    className="input text-sm"
                    placeholder="75001"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Ville</label>
                  <input
                    className="input text-sm"
                    placeholder="Paris"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Récapitulatif */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Récapitulatif</h2>
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <div className="flex justify-between">
                <span>Sous-total ({items.reduce((s, i) => s + i.quantity, 0)} articles)</span>
                <span>{formatPrice(totalAmount())}</span>
              </div>
              <div className="flex justify-between">
                <span>Livraison</span>
                <span className="text-brand-600 font-medium">Gratuite</span>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-semibold text-gray-900 text-base">
                <span>Total</span>
                <span>{formatPrice(totalAmount())}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Redirection...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Payer avec Stripe <ArrowRight size={16} />
                </span>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center mt-3 flex items-center justify-center gap-1">
              🔒 Paiement sécurisé par Stripe
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
