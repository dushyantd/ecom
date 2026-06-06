import {
  IShippingProvider,
  ShippingQuote,
  CarrierOption,
  ShipmentResponse,
  TrackingResponse,
} from './types'

export class ShiprocketProvider implements IShippingProvider {
  private apiToken: string

  constructor(apiToken?: string) {
    this.apiToken = apiToken || process.env.SHIPROCKET_API_TOKEN || 'test_token_123'
  }

  async calculateShipping(
    pincode: string,
    weight: number,
    dimensions?: { length: number; width: number; height: number }
  ): Promise<ShippingQuote> {
    await this.delay(200)

    const carriers: CarrierOption[] = [
      {
        id: 'standard_001',
        name: 'Standard Delivery (Delhivery)',
        cost: 50,
        estimatedDays: 3,
        type: 'standard',
      },
      {
        id: 'express_001',
        name: 'Express Delivery (Blue Dart)',
        cost: 100,
        estimatedDays: 1,
        type: 'express',
      },
      {
        id: 'economy_001',
        name: 'Economy Delivery (Ecom Express)',
        cost: 35,
        estimatedDays: 5,
        type: 'standard',
      },
    ]

    console.log('[Shiprocket] Calculated shipping:', { pincode, weight, dimensions })
    return { carriers, estimatedDeliveryDays: 3, totalWeight: weight }
  }

  async createShipment(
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
  ): Promise<ShipmentResponse> {
    await this.delay(300)

    const trackingNumber = `TRACK${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`
    const shipmentId = `shipment_${orderId}_${carrierId}`

    console.log('[Shiprocket] Created shipment:', { shipmentId, orderId, trackingNumber })
    return {
      shipmentId,
      trackingNumber,
      carrier: this.getCarrierName(carrierId),
      estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'created',
    }
  }

  async trackShipment(trackingNumber: string): Promise<TrackingResponse> {
    await this.delay(150)

    const statuses: Array<'created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered'> =
      ['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered']
    const status = statuses[Math.floor(Math.random() * statuses.length)]

    const events = [
      {
        status: 'created',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        location: 'Warehouse',
        description: 'Order created',
      },
      {
        status: 'picked_up',
        timestamp: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000),
        location: 'Pickup Center',
        description: 'Package picked up',
      },
    ]

    console.log('[Shiprocket] Tracking shipment:', { trackingNumber, status })
    return {
      trackingNumber,
      status,
      lastUpdate: new Date(),
      location: 'In Transit',
      estimatedDelivery: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      events,
    }
  }

  async cancelShipment(shipmentId: string): Promise<{ status: 'cancelled' }> {
    await this.delay(150)
    console.log('[Shiprocket] Cancelled shipment:', shipmentId)
    return { status: 'cancelled' }
  }

  private getCarrierName(carrierId: string): string {
    const carriers: Record<string, string> = {
      standard_001: 'Delhivery',
      express_001: 'Blue Dart',
      economy_001: 'Ecom Express',
    }
    return carriers[carrierId] || 'Unknown Carrier'
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

export const shiprocketProvider = new ShiprocketProvider()
