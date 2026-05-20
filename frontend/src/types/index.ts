// ── Utilisateurs ─────────────────────────────────────────────────────────

export type Role = 'BUYER' | 'VENDOR' | 'ADMIN'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  createdAt: string
}

export interface Vendor {
  id: string
  shopName: string
  description?: string
  logoUrl?: string
  isVerified: boolean
}

// ── Produits ──────────────────────────────────────────────────────────────

export interface Category {
  id: string
  name: string
  slug: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number        // en centimes
  stock: number
  imageUrl?: string
  isActive: boolean
  createdAt: string
  vendor: Pick<Vendor, 'shopName' | 'isVerified'>
  category?: Pick<Category, 'name' | 'slug'>
}

// ── Panier ────────────────────────────────────────────────────────────────

export interface CartItem {
  product: Product
  quantity: number
}

// ── Commandes ─────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED'

export interface OrderItem {
  id: string
  quantity: number
  unitPrice: number
  product: Pick<Product, 'name' | 'imageUrl' | 'slug'>
}

export interface Order {
  id: string
  status: OrderStatus
  totalAmount: number
  shippingAddress: {
    line1: string
    city: string
    postalCode: string
    country: string
  }
  items: OrderItem[]
  createdAt: string
}

// ── API Responses ─────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface ApiError {
  error: string
  details?: { field: string; message: string }[]
}

// ── Dashboard Analytics ───────────────────────────────────────────────────

export interface DashboardStats {
  totalRevenue: number
  monthRevenue: number
  revenueGrowth: number
  totalOrders: number
  monthOrders: number
  recentOrders: Order[]
}
