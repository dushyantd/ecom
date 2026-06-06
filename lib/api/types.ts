export interface PaymentOrderResponse {
  orderId: string
  amount: number
  currency: string
  timestamp: Date
}

export interface PaymentVerificationResponse {
  verified: boolean
  transactionId: string
  amount: number
  paymentMethod: string
  timestamp: Date
}

export interface RefundResponse {
  refundId: string
  originalPaymentId: string
  amount: number
  status: 'success' | 'pending' | 'failed'
  timestamp: Date
}

export interface IPaymentProvider {
  createOrder(
    amount: number,
    currency: string,
    metadata?: Record<string, unknown>
  ): Promise<PaymentOrderResponse>

  verifyPayment(
    paymentId: string,
    signature: string,
    orderId: string
  ): Promise<PaymentVerificationResponse>

  refund(paymentId: string, amount?: number): Promise<RefundResponse>

  getPaymentStatus(paymentId: string): Promise<{
    status: 'completed' | 'pending' | 'failed'
    amount: number
    timestamp: Date
  }>
}

export interface ShippingQuote {
  carriers: CarrierOption[]
  estimatedDeliveryDays: number
  totalWeight: number
}

export interface CarrierOption {
  id: string
  name: string
  cost: number
  estimatedDays: number
  type: 'standard' | 'express' | 'overnight'
}

export interface ShipmentResponse {
  shipmentId: string
  trackingNumber: string
  carrier: string
  estimatedDelivery: Date
  status: 'created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered'
}

export interface TrackingResponse {
  trackingNumber: string
  status: 'created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered'
  lastUpdate: Date
  location?: string
  estimatedDelivery?: Date
  events: TrackingEvent[]
}

export interface TrackingEvent {
  status: string
  timestamp: Date
  location: string
  description: string
}

export interface IShippingProvider {
  calculateShipping(
    pincode: string,
    weight: number,
    dimensions?: { length: number; width: number; height: number }
  ): Promise<ShippingQuote>

  createShipment(
    orderId: string,
    items: Array<{ sku: string; quantity: number; weight: number }>,
    shippingAddress: {
      name: string
      email: string
      phone: string
      street: string
      city: string
      state: string
      postalCode: string
      country: string
    },
    carrierId: string
  ): Promise<ShipmentResponse>

  trackShipment(trackingNumber: string): Promise<TrackingResponse>

  cancelShipment(shipmentId: string): Promise<{ status: 'cancelled' }>
}
