import Link from 'next/link'
import { ShoppingBag, Zap, Shield, Truck } from 'lucide-react'
import { ProductGrid } from '@/components/shop/ProductGrid'

export default function HomePage() {
  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <Zap size={14} />
            Marketplace multi-vendeurs
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 mb-4 max-w-2xl mx-auto leading-tight">
            Tout ce dont tu as besoin,<br />
            <span className="text-brand-600">au meilleur prix</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-xl mx-auto mb-10">
            Des centaines de vendeurs vérifiés. Paiement sécurisé. Livraison rapide.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/shop" className="btn-primary text-base px-6 py-3">
              <ShoppingBag size={18} />
              Explorer la boutique
            </Link>
            <Link href="/auth" className="btn-secondary text-base px-6 py-3">
              Vendre sur ShopFlow
            </Link>
          </div>
        </div>
      </section>

      {/* ── Arguments ─────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: 'Paiement sécurisé', desc: 'Stripe protège chaque transaction. Remboursement garanti sous 48h.' },
            { icon: Truck,  title: 'Livraison rapide',  desc: 'Commandez avant 14h, expédié le jour même par nos vendeurs vérifiés.' },
            { icon: Zap,    title: 'Multi-vendeurs',    desc: 'Des centaines de boutiques indépendantes sur une seule plateforme.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 flex gap-4">
              <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                <Icon size={20} className="text-brand-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Produits en vedette ───────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Nouveautés</h2>
          <Link href="/shop" className="text-sm text-brand-600 hover:underline font-medium">
            Voir tout →
          </Link>
        </div>
        <ProductGrid limit={8} />
      </section>
    </>
  )
}
