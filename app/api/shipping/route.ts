import { NextRequest, NextResponse } from 'next/server'
import { shiprocketProvider } from '@/lib/api/shiprocket'
import { OrderDB } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { pincode, weight, dimensions } = body

    if (!pincode || !weight) {
      return NextResponse.json(
        { success: false, error: 'pincode and weight are required' },
        { status: 400 }
      )
    }

    const quote = await shiprocketProvider.calculateShipping(pincode, weight, dimensions)

    return NextResponse.json({
      success: true,
      data: {
        carriers: quote.carriers,
        estimatedDeliveryDays: quote.estimatedDeliveryDays,
        totalWeight: quote.totalWeight,
      },
    })
  } catch (error) {
    console.error('Error calculating shipping:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to calculate shipping' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderId, items, shippingAddress, carrierId } = body

    if (!orderId || !items || !shippingAddress || !carrierId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const shipment = await shiprocketProvider.createShipment(
      orderId,
      items,
      shippingAddress,
      carrierId
    )

    await OrderDB.update(orderId, {
      status: 'shipped',
      trackingNumber: shipment.trackingNumber,
    })

    return NextResponse.json({
      success: true,
      data: {
        shipmentId: shipment.shipmentId,
        trackingNumber: shipment.trackingNumber,
        carrier: shipment.carrier,
        estimatedDelivery: shipment.estimatedDelivery,
        status: shipment.status,
      },
    })
  } catch (error) {
    console.error('Error creating shipment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create shipment' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const trackingNumber = searchParams.get('trackingNumber')

    if (!trackingNumber) {
      return NextResponse.json(
        { success: false, error: 'trackingNumber is required' },
        { status: 400 }
      )
    }

    const tracking = await shiprocketProvider.trackShipment(trackingNumber)

    return NextResponse.json({
      success: true,
      data: tracking,
    })
  } catch (error) {
    console.error('Error tracking shipment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to track shipment' },
      { status: 500 }
    )
  }
}
