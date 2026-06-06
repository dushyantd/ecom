// Product Types
export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  stock: number
  sku: string
  createdAt: Date
  updatedAt: Date
}

// Cart Types
export interface CartItem {
  productId: string
  quantity: number
  price: number
}

// User Types
export interface User {
  id: string
  email: string
  password: string
  name: string
  addresses: Address[]
  createdAt: Date
  updatedAt: Date
}

export interface Address {
  id: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
  isDefault: boolean
}

// Order Types
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'

export interface Order {
  id: string
  userId: string
  items: CartItem[]
  totalAmount: number
  status: OrderStatus
  shippingAddress: Address
  paymentId: string | null
  trackingNumber: string | null
  createdAt: Date
  updatedAt: Date
}

// Category Types
export interface Category {
  id: string
  name: string
  description: string
}
