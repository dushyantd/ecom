import fs from 'fs/promises'
import path from 'path'
import { Product, Order, User, Category } from '@/types'

const DATA_DIR = path.join(process.cwd(), 'data')

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR)
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
}

async function readJsonFile<T>(filename: string): Promise<T> {
  try {
    await ensureDataDir()
    const filePath = path.join(DATA_DIR, filename)
    const data = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(data || '[]')
  } catch (error) {
    console.error(`Error reading ${filename}:`, error)
    return [] as unknown as T
  }
}

async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  try {
    await ensureDataDir()
    const filePath = path.join(DATA_DIR, filename)
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (error) {
    console.error(`Error writing ${filename}:`, error)
  }
}

export const ProductDB = {
  async getAll(): Promise<Product[]> {
    return readJsonFile<Product[]>('products.json')
  },
  async getById(id: string): Promise<Product | null> {
    const products = await this.getAll()
    return products.find((p) => p.id === id) || null
  },
  async create(product: Product): Promise<Product> {
    const products = await this.getAll()
    products.push(product)
    await writeJsonFile('products.json', products)
    return product
  },
  async update(id: string, updates: Partial<Product>): Promise<Product | null> {
    const products = await this.getAll()
    const index = products.findIndex((p) => p.id === id)
    if (index === -1) return null
    const updated = { ...products[index], ...updates, id }
    products[index] = updated
    await writeJsonFile('products.json', products)
    return updated
  },
}

export const OrderDB = {
  async getAll(): Promise<Order[]> {
    return readJsonFile<Order[]>('orders.json')
  },
  async getById(id: string): Promise<Order | null> {
    const orders = await this.getAll()
    return orders.find((o) => o.id === id) || null
  },
  async getByUserId(userId: string): Promise<Order[]> {
    const orders = await this.getAll()
    return orders.filter((o) => o.userId === userId)
  },
  async create(order: Order): Promise<Order> {
    const orders = await this.getAll()
    orders.push(order)
    await writeJsonFile('orders.json', orders)
    return order
  },
  async update(id: string, updates: Partial<Order>): Promise<Order | null> {
    const orders = await this.getAll()
    const index = orders.findIndex((o) => o.id === id)
    if (index === -1) return null
    const updated = { ...orders[index], ...updates, id }
    orders[index] = updated
    await writeJsonFile('orders.json', orders)
    return updated
  },
}

export const UserDB = {
  async getAll(): Promise<User[]> {
    return readJsonFile<User[]>('users.json')
  },
  async getByEmail(email: string): Promise<User | null> {
    const users = await this.getAll()
    return users.find((u) => u.email === email) || null
  },
  async create(user: User): Promise<User> {
    const users = await this.getAll()
    users.push(user)
    await writeJsonFile('users.json', users)
    return user
  },
}

export const CategoryDB = {
  async getAll(): Promise<Category[]> {
    return readJsonFile<Category[]>('categories.json')
  },
}
