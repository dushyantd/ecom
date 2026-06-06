import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem } from '@/types'

interface CartStore {
  items: CartItem[]
  totalPrice: number
  totalItems: number
  addItem: (productId: string, quantity: number, price: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}

function calculateTotals(items: CartItem[]) {
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  return { totalPrice, totalItems }
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      totalPrice: 0,
      totalItems: 0,

      addItem: (productId: string, quantity: number, price: number) => {
        set((state) => {
          const existingItem = state.items.find((item) => item.productId === productId)
          let items: CartItem[]
          if (existingItem) {
            items = state.items.map((item) =>
              item.productId === productId
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          } else {
            items = [...state.items, { productId, quantity, price }]
          }
          const totals = calculateTotals(items)
          return { items, ...totals }
        })
      },

      removeItem: (productId: string) => {
        set((state) => {
          const items = state.items.filter((item) => item.productId !== productId)
          const totals = calculateTotals(items)
          return { items, ...totals }
        })
      },

      updateQuantity: (productId: string, quantity: number) => {
        set((state) => {
          const items =
            quantity <= 0
              ? state.items.filter((item) => item.productId !== productId)
              : state.items.map((item) =>
                  item.productId === productId ? { ...item, quantity } : item
                )
          const totals = calculateTotals(items)
          return { items, ...totals }
        })
      },

      clearCart: () => {
        set({ items: [], totalPrice: 0, totalItems: 0 })
      },
    }),
    { name: 'cart-storage' }
  )
)
