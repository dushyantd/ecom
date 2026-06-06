import { NextRequest, NextResponse } from 'next/server'
import { ProductDB } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get('category')
    const search = searchParams.get('search')?.toLowerCase()

    let products = await ProductDB.getAll()

    if (category) {
      products = products.filter((p) => p.category === category)
    }

    if (search) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      )
    }

    return NextResponse.json({ success: true, data: products })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, price, image, category, stock, sku } = body

    if (!name || !price || !category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const product = {
      id: `prod_${Date.now()}`,
      name,
      description,
      price,
      image,
      category,
      stock: stock || 0,
      sku: sku || '',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const created = await ProductDB.create(product)
    return NextResponse.json({ success: true, data: created }, { status: 201 })
  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
