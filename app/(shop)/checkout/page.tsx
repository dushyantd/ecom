'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { Address } from '@/types'

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((state) => state.items)
  const totalPrice = useCartStore((state) => state.totalPrice)
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const [shippingAddress, setShippingAddress] = useState<Address>({
    id: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
  })

  const [shippingOptions, setShippingOptions] = useState<any[]>([])
  const [selectedCarrier, setSelectedCarrier] = useState<string | null>(null)
  const [shippingCost, setShippingCost] = useState(0)
  const [loading, setLoading] = useState(false)
  const [orderCreated, setOrderCreated] = useState<string | null>(null)

  if (!isAuthenticated || !user) {
    router.push('/login')
    return null
  }

  if (items.length === 0) {
    router.push('/cart')
    return null
  }

  const calculateShipping = async () => {
    if (!shippingAddress.postalCode) {
      alert('Please enter postal code')
      return
    }

    try {
      setLoading(true)
      const response = await fetch('/api/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pincode: shippingAddress.postalCode,
          weight: 2,
        }),
      })

      const result = await response.json()
      if (result.success) {
        setShippingOptions(result.data.carriers)
        if (result.data.carriers.length > 0) {
          setSelectedCarrier(result.data.carriers[0].id)
          setShippingCost(result.data.carriers[0].cost)
        }
      }
    } catch (error) {
      console.error('Error calculating shipping:', error)
      alert('Failed to calculate shipping')
    } finally {
      setLoading(false)
    }
  }

  const createOrder = async () => {
    try {
      setLoading(true)

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          items,
          totalAmount: totalPrice + shippingCost,
          shippingAddress,
        }),
      })

      const orderResult = await orderResponse.json()
      if (!orderResult.success) throw new Error('Failed to create order')

      const orderId = orderResult.data.id
      setOrderCreated(orderId)

      const paymentResponse = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: (totalPrice + shippingCost) * 100,
          currency: 'INR',
          orderId,
        }),
      })

      const paymentResult = await paymentResponse.json()
      if (!paymentResult.success) throw new Error('Failed to create payment')

      console.log('Payment Order Created:', paymentResult.data)
      alert(
        'Payment order created! (Demo: In production, Razorpay modal would open)\nOrder ID: ' +
          orderId
      )

      setTimeout(async () => {
        try {
          const shipmentResponse = await fetch('/api/shipping', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId,
              items: items.map((item) => ({
                sku: item.productId,
                quantity: item.quantity,
                weight: 0.5,
              })),
              shippingAddress,
              carrierId: selectedCarrier,
            }),
          })

          const shipmentResult = await shipmentResponse.json()
          if (shipmentResult.success) {
            console.log('Shipment created:', shipmentResult.data)
            alert(
              'Order created and shipment initiated!\nTracking #: ' +
                shipmentResult.data.trackingNumber
            )
          }
        } catch (error) {
          console.error('Error creating shipment:', error)
        }
      }, 2000)
    } catch (error) {
      console.error('Error in checkout:', error)
      alert('Checkout failed: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Shipping Address</h2>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Street Address"
              value={shippingAddress.street}
              onChange={(e) =>
                setShippingAddress({ ...shippingAddress, street: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="City"
              value={shippingAddress.city}
              onChange={(e) =>
                setShippingAddress({ ...shippingAddress, city: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="State"
              value={shippingAddress.state}
              onChange={(e) =>
                setShippingAddress({ ...shippingAddress, state: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Postal Code"
              value={shippingAddress.postalCode}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  postalCode: e.target.value,
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />

            <button
              onClick={calculateShipping}
              disabled={loading}
              className="w-full py-2 bg-secondary text-white rounded-lg font-medium hover:bg-green-600 disabled:bg-gray-400 transition-colors"
            >
              {loading ? 'Calculating...' : 'Calculate Shipping'}
            </button>
          </div>

          {shippingOptions.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-bold text-gray-900 mb-3">Shipping Options</h3>
              <div className="space-y-2">
                {shippingOptions.map((option) => (
                  <label key={option.id} className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="carrier"
                      value={option.id}
                      checked={selectedCarrier === option.id}
                      onChange={() => {
                        setSelectedCarrier(option.id)
                        setShippingCost(option.cost)
                      }}
                      className="mr-3"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{option.name}</p>
                      <p className="text-sm text-gray-600">{option.estimatedDays} days</p>
                    </div>
                    <p className="font-semibold">₹{option.cost}</p>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 h-fit sticky top-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Summary</h2>

          <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between text-gray-600">
                <span>{item.productId} x{item.quantity}</span>
                <span>₹{(item.price * item.quantity).toFixed(0)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{totalPrice.toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>₹{shippingCost.toFixed(0)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200">
              <span>Total</span>
              <span>₹{(totalPrice + shippingCost).toFixed(0)}</span>
            </div>
          </div>

          <button
            onClick={createOrder}
            disabled={loading || shippingOptions.length === 0}
            className="w-full py-3 bg-primary text-white rounded-lg font-bold hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Processing...' : 'Place Order'}
          </button>

          {orderCreated && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800">
                Order created! ID: <span className="font-bold">{orderCreated}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
