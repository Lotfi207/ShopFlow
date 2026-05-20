'use client'

import { useEffect, useState, useCallback } from 'react'
import { stripeApi } from '@/lib/api'
import { DashboardStats } from '@/types'
import { formatPrice, formatDate, orderStatusConfig } from '@/lib/utils'
import { useDashboardSocket } from '@/hooks/useSocket'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts'
import { TrendingUp, TrendingDown, ShoppingBag, DollarSign, Activity, Bell } from 'lucide-react'
import toast from 'react-hot-toast'

// Données de graphique mock pour la démo (à remplacer par des données réelles de l'API)
const MOCK_CHART = [
  { mois: 'Jan', ca: 4200 }, { mois: 'Fév', ca: 6100 }, { mois: 'Mar', ca: 5800 },
  { mois: 'Avr', ca: 8900 }, { mois: 'Mai', ca: 7200 }, { mois: 'Jun', ca: 11400 },
]

function StatCard({ title, value, sub, trend, icon: Icon }: {
  title: string; value: string; sub: string; trend?: number; icon: any
}) {
  const isUp = (trend ?? 0) >= 0
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
          <Icon size={20} className="text-brand-600" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${isUp ? 'text-green-600' : 'text-red-500'}`}>
            {isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-0.5">{value}</p>
      <p className="text-xs text-gray-400">{title}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [liveEvents, setLiveEvents] = useState<{ id: number; msg: string; time: string }[]>([])
  let eventId = 0

  const fetchStats = async () => {
    try {
      const { data } = await stripeApi.dashboardStats()
      setStats(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStats() }, [])

  // WebSocket — écoute les événements en temps réel
  const handleSocketEvent = useCallback((event: string, data: any) => {
    const messages: Record<string, string> = {
      'order:new':  `🛒 Nouvelle commande créée`,
      'order:paid': `💰 Commande payée — ${formatPrice(data.amount)}`,
      'product:created': `📦 Nouveau produit ajouté`,
    }
    const msg = messages[event] || event

    toast.success(msg, { duration: 4000 })
    setLiveEvents((prev) => [
      { id: ++eventId, msg, time: new Date().toLocaleTimeString('fr-FR') },
      ...prev.slice(0, 9), // garder les 10 derniers
    ])

    // Rafraîchir les stats après un paiement
    if (event === 'order:paid') fetchStats()
  }, [])

  useDashboardSocket(handleSocketEvent)

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="skeleton h-8 w-64 mb-8" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[1,2,3,4].map(i => <div key={i} className="skeleton h-32 rounded-xl" />)}
        </div>
        <div className="skeleton h-64 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">Suivi en temps réel via WebSocket</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-full font-medium">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard
          title="Chiffre d'affaires total"
          value={formatPrice(stats?.totalRevenue ?? 0)}
          sub="depuis le début"
          icon={DollarSign}
        />
        <StatCard
          title="CA ce mois"
          value={formatPrice(stats?.monthRevenue ?? 0)}
          sub="vs mois dernier"
          trend={stats?.revenueGrowth}
          icon={TrendingUp}
        />
        <StatCard
          title="Commandes totales"
          value={String(stats?.totalOrders ?? 0)}
          sub="payées confirmées"
          icon={ShoppingBag}
        />
        <StatCard
          title="Commandes ce mois"
          value={String(stats?.monthOrders ?? 0)}
          sub="en cours de période"
          icon={Activity}
        />
      </div>

      {/* Graphique CA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 card p-6">
          <h2 className="font-semibold text-gray-900 mb-6">Évolution du CA (6 mois)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MOCK_CHART}>
              <defs>
                <linearGradient id="colorCa" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}€`} />
              <Tooltip formatter={(v: number) => [`${v}€`, 'CA']} contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13 }} />
              <Area type="monotone" dataKey="ca" stroke="#16a34a" strokeWidth={2} fill="url(#colorCa)" dot={{ r: 3, fill: '#16a34a' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Flux temps réel */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Bell size={16} className="text-brand-600" /> Événements live
          </h2>
          {liveEvents.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              <Activity size={24} className="mx-auto mb-2 opacity-30" />
              En attente d'activité…
            </div>
          ) : (
            <div className="space-y-2">
              {liveEvents.map((ev) => (
                <div key={ev.id} className="text-xs bg-gray-50 rounded-lg p-2.5 flex justify-between items-start gap-2">
                  <span className="text-gray-700">{ev.msg}</span>
                  <span className="text-gray-400 shrink-0">{ev.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dernières commandes */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-5">Dernières commandes</h2>
        {!stats?.recentOrders?.length ? (
          <p className="text-gray-400 text-sm">Aucune commande récente</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 border-b border-gray-100">
                  <th className="text-left pb-3 font-medium">Commande</th>
                  <th className="text-left pb-3 font-medium">Client</th>
                  <th className="text-left pb-3 font-medium">Date</th>
                  <th className="text-left pb-3 font-medium">Statut</th>
                  <th className="text-right pb-3 font-medium">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentOrders.map((order: any) => {
                  const s = orderStatusConfig[order.status as keyof typeof orderStatusConfig]
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="py-3 font-mono text-xs text-gray-500">
                        #{order.id.slice(-8).toUpperCase()}
                      </td>
                      <td className="py-3 text-gray-900">{order.user?.name ?? '—'}</td>
                      <td className="py-3 text-gray-400">{formatDate(order.createdAt)}</td>
                      <td className="py-3">
                        <span className={`badge ${s?.bg} ${s?.color}`}>{s?.label}</span>
                      </td>
                      <td className="py-3 text-right font-semibold text-gray-900">
                        {formatPrice(order.totalAmount)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
