'use client'

import { X, ShoppingBag, Trash2, Plus, Minus } from 'lucide-react'
import { useCartStore } from '@/store'
import { formatPrice } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, totalAmount, clearCart } = useCartStore()
  const router = useRouter()

  const handleCheckout = () => {
    closeCart()
    router.push('/cart')
  }

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl animate-slide-in flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 font-semibold text-gray-900">
            <ShoppingBag size={20} className="text-brand-600" />
            Mon panier
            {items.length > 0 && (
              <span className="badge bg-brand-50 text-brand-700">{items.length} article{items.length > 1 ? 's' : ''}</span>
            )}
          </div>
          <button onClick={closeCart} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-3">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingBag size={28} className="text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm">Ton panier est vide</p>
              <button onClick={closeCart} className="btn-primary text-sm mt-2">
                Continuer mes achats
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.product.id} className="flex gap-4 py-3 border-b border-gray-50 last:border-0">
                {/* Image placeholder */}
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center shrink-0 text-2xl">
                  🛍️
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">{item.product.name}</p>
                  <p className="text-xs text-gray-400 mb-2">{item.product.vendor.shopName}</p>

                  {/* Quantité */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-6 h-6 rounded-md border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="w-6 h-6 rounded-md border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                {/* Prix + supprimer */}
                <div className="flex flex-col items-end justify-between">
                  <span className="font-semibold text-sm text-gray-900">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="p-1 hover:text-red-500 text-gray-300 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 space-y-3">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Sous-total</span>
              <span className="font-semibold text-gray-900">{formatPrice(totalAmount())}</span>
            </div>
            <p className="text-xs text-gray-400">Livraison calculée à l'étape suivante</p>
            <button onClick={handleCheckout} className="btn-primary w-full text-base py-3">
              Commander — {formatPrice(totalAmount())}
            </button>
            <button onClick={clearCart} className="btn-ghost w-full text-sm text-gray-400">
              Vider le panier
            </button>
          </div>
        )}
      </div>
    </>
  )
}
