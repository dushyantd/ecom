import { NextRequest, NextResponse } from 'next/server'
import { OrderDB } from '@/lib/db'
import { Order, CartItem, Address } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      )
    }

    const orders = await OrderDB.getByUserId(userId)
    return NextResponse.json({ success: true, data: orders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, items, totalAmount, shippingAddress } = body

    if (!userId || !items || !totalAmount || !shippingAddress) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const order: Order = {
      id: `order_${Date.now()}`,
      userId,
      items: items as CartItem[],
      totalAmount,
      status: 'pending',
      shippingAddress: shippingAddress as Address,
      paymentId: null,
      trackingNumber: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const created = await OrderDB.create(order)
    return NextResponse.json({ success: true, data: created }, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
