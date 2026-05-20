import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Injecter automatiquement le token JWT dans chaque requête
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    // Source 1 : clé directe écrite par setAuth()
    let token = localStorage.getItem('shopflow_token')

    // Source 2 : store Zustand persisté (fallback si la clé directe est absente)
    if (!token) {
      try {
        const raw = localStorage.getItem('shopflow-auth')
        if (raw) token = JSON.parse(raw)?.state?.token ?? null
      } catch {}
    }

    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Rediriger vers /auth si token expiré
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('shopflow_token')
      window.location.href = '/auth'
    }
    return Promise.reject(error)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ── Produits ──────────────────────────────────────────────────────────────

export const productApi = {
  list: (params?: {
    page?: number
    limit?: number
    search?: string
    categoryId?: string
    sortBy?: string
  }) => api.get('/products', { params }),

  get: (slug: string) => api.get(`/products/${slug}`),

  create: (data: FormData | object) => api.post('/products', data),

  update: (id: string, data: object) => api.put(`/products/${id}`, data),

  delete: (id: string) => api.delete(`/products/${id}`),
}

// ── Commandes ─────────────────────────────────────────────────────────────

export const orderApi = {
  create: (data: {
    items: { productId: string; quantity: number }[]
    shippingAddress: { line1: string; city: string; postalCode: string; country: string }
  }) => api.post('/orders', data),

  myOrders: () => api.get('/orders/my'),

  get: (id: string) => api.get(`/orders/${id}`),

  all: (params?: { page?: number; status?: string }) =>
    api.get('/orders/admin/all', { params }),
}

// ── Stripe ────────────────────────────────────────────────────────────────

export const stripeApi = {
  createCheckoutSession: (orderId: string) =>
    api.post('/stripe/create-checkout-session', { orderId }),

  dashboardStats: () => api.get('/stripe/dashboard-stats'),
}

// ── Vendeurs ──────────────────────────────────────────────────────────────

export const vendorApi = {
  list: () => api.get('/vendors'),
  products: (id: string) => api.get(`/vendors/${id}/products`),
  updateProfile: (data: object) => api.put('/vendors/profile', data),
}