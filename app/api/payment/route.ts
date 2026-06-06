import { NextRequest, NextResponse } from 'next/server'
import { razorpayProvider } from '@/lib/api/razorpay'
import { OrderDB } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { amount, currency = 'INR', orderId } = body

    if (!amount || !orderId) {
      return NextResponse.json(
        { success: false, error: 'amount and orderId are required' },
        { status: 400 }
      )
    }

    const paymentOrder = await razorpayProvider.createOrder(amount, currency, { orderId })
    await OrderDB.update(orderId, { paymentId: paymentOrder.orderId })

    return NextResponse.json({
      success: true,
      data: {
        orderId: paymentOrder.orderId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        timestamp: paymentOrder.timestamp,
      },
    })
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create payment order' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { paymentId, signature, orderId } = body

    if (!paymentId || !signature || !orderId) {
      return NextResponse.json(
        { success: false, error: 'paymentId, signature, and orderId are required' },
        { status: 400 }
      )
    }

    const verification = await razorpayProvider.verifyPayment(
      paymentId,
      signature,
      orderId
    )

    if (!verification.verified) {
      return NextResponse.json(
        { success: false, error: 'Payment verification failed' },
        { status: 400 }
      )
    }

    await OrderDB.update(orderId, {
      status: 'confirmed',
      paymentId: verification.transactionId,
    })

    return NextResponse.json({
      success: true,
      data: verification,
    })
  } catch (error) {
    console.error('Error verifying payment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment' },
      { status: 500 }
    )
  }
}
