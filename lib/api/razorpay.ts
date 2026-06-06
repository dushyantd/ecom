import {
  IPaymentProvider,
  PaymentOrderResponse,
  PaymentVerificationResponse,
  RefundResponse,
} from './types'
import crypto from 'crypto'

export class RazorpayProvider implements IPaymentProvider {
  private apiKey: string
  private apiSecret: string

  constructor(apiKey?: string, apiSecret?: string) {
    this.apiKey = apiKey || process.env.RAZORPAY_KEY_ID || 'test_key_123'
    this.apiSecret = apiSecret || process.env.RAZORPAY_KEY_SECRET || 'test_secret_123'
  }

  async createOrder(
    amount: number,
    currency: string = 'INR',
    metadata?: Record<string, unknown>
  ): Promise<PaymentOrderResponse> {
    await this.delay(100)
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    console.log('[Razorpay] Created order:', { orderId, amount, currency, metadata })
    return { orderId, amount, currency, timestamp: new Date() }
  }

  async verifyPayment(
    paymentId: string,
    signature: string,
    orderId: string
  ): Promise<PaymentVerificationResponse> {
    await this.delay(100)
    const isVerified = this.verifySignature(orderId, paymentId, signature)
    console.log('[Razorpay] Verified payment:', { paymentId, orderId, verified: isVerified })
    return {
      verified: isVerified,
      transactionId: paymentId,
      amount: 0,
      paymentMethod: 'card',
      timestamp: new Date(),
    }
  }

  async refund(paymentId: string, amount?: number): Promise<RefundResponse> {
    await this.delay(150)
    const refundId = `refund_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    console.log('[Razorpay] Created refund:', { refundId, paymentId, amount })
    return {
      refundId,
      originalPaymentId: paymentId,
      amount: amount || 0,
      status: 'success',
      timestamp: new Date(),
    }
  }

  async getPaymentStatus(
    paymentId: string
  ): Promise<{ status: 'completed' | 'pending' | 'failed'; amount: number; timestamp: Date }> {
    await this.delay(100)
    return { status: 'completed', amount: 0, timestamp: new Date() }
  }

  private verifySignature(orderId: string, paymentId: string, signature: string): boolean {
    try {
      const body = `${orderId}|${paymentId}`
      const expectedSignature = crypto
        .createHmac('sha256', this.apiSecret)
        .update(body)
        .digest('hex')
      return expectedSignature === signature
    } catch {
      return false
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

export const razorpayProvider = new RazorpayProvider()
