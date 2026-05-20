'use client'

import { useState } from 'react'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'BUYER' })
  const { setAuth } = useAuthStore()
  const router = useRouter()

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = mode === 'login'
        ? await authApi.login({ email: form.email, password: form.password })
        : await authApi.register(form)

      setAuth(data.user, data.token)
      toast.success(mode === 'login' ? `Bienvenue, ${data.user.name} !` : 'Compte créé avec succès !')
      router.push('/')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="card p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">
              Shop<span className="text-brand-600">Flow</span>
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {mode === 'login' ? 'Connecte-toi à ton compte' : 'Crée ton compte gratuitement'}
            </p>
          </div>

          {/* Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'login' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Connexion
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${mode === 'register' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Inscription
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Nom complet</label>
                <input className="input" placeholder="Jean Dupont" value={form.name} onChange={set('name')} required />
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email</label>
              <input className="input" type="email" placeholder="jean@exemple.fr" value={form.email} onChange={set('email')} required />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Mot de passe</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required minLength={8} />
              {mode === 'register' && <p className="text-xs text-gray-400 mt-1">Minimum 8 caractères</p>}
            </div>

            {mode === 'register' && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Je suis…</label>
                <select className="input" value={form.role} onChange={set('role')}>
                  <option value="BUYER">Acheteur — je veux acheter des produits</option>
                  <option value="VENDOR">Vendeur — je veux créer ma boutique</option>
                </select>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
              {loading ? (
                <span className="flex items-center gap-2 justify-center">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Chargement...
                </span>
              ) : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>

          {/* Comptes de test */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center mb-3">Comptes de test</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Acheteur', email: 'acheteur@shopflow.fr' },
                { label: 'Vendeur', email: 'vendeur@shopflow.fr' },
              ].map(({ label, email }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setForm({ ...form, email, password: 'password123' })
                  }}
                  className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg py-2 px-3 transition-colors border border-gray-100"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
