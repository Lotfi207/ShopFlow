'use client'

import { useEffect, useState } from 'react'
import { orderApi } from '@/lib/api'
import { Order } from '@/types'
import { formatPrice, formatDate, orderStatusConfig } from '@/lib/utils'
import { Package, ChevronDown, ChevronUp } from 'lucide-react'
import Link from 'next/link'

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    orderApi.myOrders()
      .then(({ data }) => setOrders(data.orders))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="skeleton h-8 w-48 mb-8" />
        {[1,2,3].map(i => <div key={i} className="skeleton h-24 w-full rounded-xl mb-4" />)}
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Mes commandes</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={40} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">Aucune commande pour l'instant</p>
          <Link href="/shop" className="btn-primary">Aller faire des achats</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = orderStatusConfig[order.status]
            const isOpen = expanded === order.id

            return (
              <div key={order.id} className="card overflow-hidden">
                {/* Header commande */}
                <button
                  onClick={() => setExpanded(isOpen ? null : order.id)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <Package size={18} className="text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        Commande #{order.id.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`badge ${status.bg} ${status.color}`}>{status.label}</span>
                    <span className="font-bold text-gray-900">{formatPrice(order.totalAmount)}</span>
                    {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </button>

                {/* Détail articles */}
                {isOpen && (
                  <div className="border-t border-gray-100 px-5 pb-5 pt-4">
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-100 rounded-md flex items-center justify-center text-base">🛍️</div>
                            <div>
                              <p className="font-medium text-gray-900">{item.product.name}</p>
                              <p className="text-gray-400 text-xs">Qté: {item.quantity}</p>
                            </div>
                          </div>
                          <span className="font-medium">{formatPrice(item.unitPrice * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Adresse livraison */}
                    {order.shippingAddress && (
                      <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
                        📦 Livraison : {(order.shippingAddress as any).line1}, {(order.shippingAddress as any).postalCode} {(order.shippingAddress as any).city}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
