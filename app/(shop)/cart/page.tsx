'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { Product } from '@/types'

export default function CartPage() {
  const items = useCartStore((state) => state.items)
  const totalPrice = useCartStore((state) => state.totalPrice)
  const removeItem = useCartStore((state) => state.removeItem)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const [products, setProducts] = useState<Map<string, Product>>(new Map())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    try {
      setLoading(true)
      const response = await fetch('/api/products')
      const result = await response.json()

      if (result.success) {
        const productMap = new Map(result.data.map((p: Product) => [p.id, p]))
        setProducts(productMap)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-8 text-center">
        <p className="text-gray-600">Loading cart...</p>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg mb-4">Your cart is empty</p>
          <Link href="/" className="text-primary font-medium hover:underline">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="space-y-4">
                {items.map((item) => {
                  const product = products.get(item.productId)
                  return (
                    <div
                      key={item.productId}
                      className="flex gap-4 pb-4 border-b border-gray-200 last:border-b-0"
                    >
                      {product && (
                        <>
                          <div className="w-20 h-20 bg-gray-200 rounded-lg">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-800">{product.name}</h3>
                            <p className="text-gray-600 text-sm">₹{item.price}</p>
                          </div>
                        </>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="px-2 py-1 border border-gray-300 rounded"
                        >
                          -
                        </button>
                        <span className="px-4">{item.quantity}</span>
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          className="px-2 py-1 border border-gray-300 rounded"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right flex-shrink-0 w-20">
                        <p className="font-semibold text-gray-800">
                          ₹{(item.price * item.quantity).toFixed(0)}
                        </p>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 h-fit sticky top-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({items.length} items)</span>
                <span>₹{totalPrice.toFixed(0)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200">
                <span>Total</span>
                <span>₹{totalPrice.toFixed(0)}</span>
              </div>
            </div>

            {isAuthenticated ? (
              <Link
                href="/checkout"
                className="w-full block text-center py-2 bg-primary text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                Proceed to Checkout
              </Link>
            ) : (
              <Link
                href="/login"
                className="w-full block text-center py-2 bg-primary text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                Login to Checkout
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
