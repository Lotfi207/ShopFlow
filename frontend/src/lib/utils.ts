import { OrderStatus } from '@/types'

// Convertit les centimes en euros lisibles: 2999 → "29,99 €"
export const formatPrice = (cents: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

// Formate une date ISO en français: "12 juin 2024"
export const formatDate = (iso: string): string => {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Libellé et couleur Tailwind pour chaque statut de commande
export const orderStatusConfig: Record<
  OrderStatus,
  { label: string; color: string; bg: string }
> = {
  PENDING:    { label: 'En attente',     color: 'text-amber-700',  bg: 'bg-amber-50'  },
  PAID:       { label: 'Payée',          color: 'text-blue-700',   bg: 'bg-blue-50'   },
  PROCESSING: { label: 'En préparation', color: 'text-purple-700', bg: 'bg-purple-50' },
  SHIPPED:    { label: 'Expédiée',       color: 'text-indigo-700', bg: 'bg-indigo-50' },
  DELIVERED:  { label: 'Livrée',         color: 'text-green-700',  bg: 'bg-green-50'  },
  CANCELLED:  { label: 'Annulée',        color: 'text-red-700',    bg: 'bg-red-50'    },
  REFUNDED:   { label: 'Remboursée',     color: 'text-gray-700',   bg: 'bg-gray-100'  },
}

// Génère les initiales d'un nom: "Jean Dupont" → "JD"
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// Tronque un texte avec ellipsis
export const truncate = (text: string, max: number): string => {
  return text.length > max ? text.slice(0, max) + '…' : text
}
