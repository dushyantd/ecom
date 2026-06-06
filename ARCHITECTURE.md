# EcommStore Architecture Documentation

## Overview

EcommStore is built with clean, modular architecture prioritizing:
- **Separation of Concerns** - Clear layer boundaries
- **Provider Abstraction** - Easy to swap payment/shipping
- **Scalability** - MVP foundation for growth
- **Testability** - Mockable providers and stores

## Architecture Layers

### 1. Presentation Layer (React)
**Files**: `app/` and `components/`

- Pages manage routing and data fetching
- Components are reusable UI elements
- Zustand stores for state management
- No direct API coupling

### 2. State Management (Zustand)
**Files**: `store/cartStore.ts`, `store/authStore.ts`

```typescript
// Example: Cart Store
export const useCartStore = create<CartStore>()(
  persist((set) => ({
    items: [],
    addItem: (productId, quantity, price) => { ... },
  }), { name: 'cart-storage' })
)
```

**Benefits**:
- Lightweight vs Redux
- Built-in localStorage persistence
- No boilerplate

### 3. API Layer (Next.js Routes)
**Files**: `app/api/*/route.ts`

Routes delegate to provider abstractions:
```typescript
// app/api/payment/route.ts
export async function POST(request) {
  const paymentOrder = await razorpayProvider.createOrder(...)
  // ...
}
```

### 4. Provider Abstraction
**Files**: `lib/api/types.ts`, `lib/api/razorpay.ts`, `lib/api/shiprocket.ts`

**Interface-based design pattern**:

```typescript
// lib/api/types.ts - Contract
export interface IPaymentProvider {
  createOrder(...): Promise<PaymentOrderResponse>
  verifyPayment(...): Promise<PaymentVerificationResponse>
}

// lib/api/razorpay.ts - Implementation
export class RazorpayProvider implements IPaymentProvider {
  async createOrder(...) { /* placeholder */ }
  async verifyPayment(...) { /* placeholder */ }
}
```

**Why abstraction?**
1. Swap providers without changing routes
2. Easy testing with mocks
3. Clear contracts
4. Single responsibility

### 5. Data Layer
**Files**: `lib/db/index.ts`

**Current**: JSON file storage
```typescript
export const ProductDB = {
  async getAll(): Promise<Product[]>,
  async create(product): Promise<Product>,
  async update(id, updates): Promise<Product | null>,
}
```

**Future**: Prisma + PostgreSQL (same interface)

## Data Flow Examples

### Adding Product to Cart
```
1. ProductCard Component (onClick)
   ↓
2. useCartStore.addItem(productId, quantity, price)
   ↓
3. Zustand updates state + persists to localStorage
   ↓
4. React re-renders with new cart totals
```

### Creating Order with Payment & Shipping
```
1. Checkout Page (user submits address)
   ↓
2. POST /api/orders (creates Order)
   ↓ OrderDB.create(order)
3. POST /api/payment (creates payment order)
   ↓ razorpayProvider.createOrder(...)
4. PUT /api/payment (verifies payment)
   ↓ razorpayProvider.verifyPayment(...)
5. PUT /api/shipping (creates shipment)
   ↓ shiprocketProvider.createShipment(...)
6. Order updated with trackingNumber
```

## Directory Structure Rationale

```
ecommerce-app/
├── app/                      # Next.js App Router
│   ├── api/                 # Stateless API routes
│   ├── (auth)/              # Auth routes (group)
│   ├── (shop)/              # Shop routes (group)
│   └── layout.tsx
│
├── lib/                     # Core logic (not routes)
│   ├── api/                # Provider abstractions
│   │   ├── types.ts       # Interfaces
│   │   ├── razorpay.ts    # Implementation
│   │   └── shiprocket.ts  # Implementation
│   ├── db/                # Data access layer
│   ├── hooks/             # Custom React hooks
│   └── utils/             # Helpers
│
├── components/             # Reusable components
│   ├── ProductCard/
│   ├── Cart/
│   └── Navigation/
│
├── store/                 # Zustand stores
│   ├── cartStore.ts
│   ├── authStore.ts
│   └── filterStore.ts
│
├── types/                 # TypeScript definitions
│   └── index.ts          # Single source of truth
│
└── data/                  # JSON storage (MVP)
    ├── products.json
    ├── orders.json
    ├── users.json
    └── categories.json
```

## Design Patterns Used

### 1. Interface Segregation
```typescript
// Minimal interface contract
interface IPaymentProvider {
  createOrder(amount, currency, metadata?): Promise<...>
  verifyPayment(paymentId, signature, orderId): Promise<...>
  refund(paymentId, amount?): Promise<...>
}
```

### 2. Dependency Injection
```typescript
// Easy to test with mocks
export async function POST(request) {
  const paymentProvider = razorpayProvider // could be injected
  const result = await paymentProvider.createOrder(...)
}
```

### 3. Single Responsibility
- Routes → delegate to providers
- Providers → handle external APIs
- Database → handle persistence
- Stores → handle local state

### 4. Repository Pattern
```typescript
// ProductDB abstracts storage details
export const ProductDB = {
  async getAll(): Promise<Product[]>,
  async getById(id): Promise<Product | null>,
  async create(product): Promise<Product>,
  // Can switch from JSON to DB without changing callers
}
```

## Key Decisions & Trade-offs

### ✅ Next.js App Router (vs Pages Router)
- Server Components by default
- Better performance
- Cleaner structure
- Streaming support

### ✅ Zustand (vs Redux/Context)
- 90% less boilerplate
- Built-in persistence middleware
- Better DevX
- Smaller bundle

### ✅ Tailwind CSS (vs CSS-in-JS)
- No runtime overhead
- Utility-first is fast to build
- Large community
- Better autocomplete

### ✅ JSON Storage (vs Database)
**Pros**:
- Quick MVP without DB setup
- Easy to understand
- Easy to version control

**Cons**:
- Not production-ready
- Limited query capabilities
- No transactions

**Migration**: DB layer abstraction makes switching to PostgreSQL + Prisma trivial

### ✅ Provider Abstraction
Instead of:
```typescript
// ❌ Tightly coupled
import Razorpay from 'razorpay'
const razorpay = new Razorpay(...)
```

We use:
```typescript
// ✅ Loosely coupled
interface IPaymentProvider {
  createOrder(...): Promise<...>
}

class RazorpayProvider implements IPaymentProvider {
  createOrder(...) { /* can be replaced */ }
}
```

## Extension Points

### Adding a New Feature

**Example: Wishlist**

1. Add type to `types/index.ts`:
```typescript
interface Wishlist {
  userId: string
  productIds: string[]
}
```

2. Add store to `store/wishlistStore.ts`

3. Add API route to `app/api/wishlist/route.ts`

4. Create component in `components/Wishlist/`

5. Use in pages

### Swapping Providers

**Replace Razorpay with Stripe**

1. Create `lib/api/stripe.ts` implementing `IPaymentProvider`
2. Update import in `app/api/payment/route.ts`
3. Everything else works unchanged ✓

### Database Migration

**JSON → PostgreSQL + Prisma**

1. `npm install @prisma/client`
2. Define schema in `prisma/schema.prisma`
3. Replace `lib/db/index.ts` with Prisma client
4. API routes unchanged ✓
5. React components unchanged ✓

## Performance Considerations

### Frontend
- Image lazy loading
- Code splitting via Next.js
- Zustand for efficient updates
- Tailwind CSS purging

### Backend
- Simulated API delays for realism
- Optimized queries with filters
- No N+1 problems

### Future
- Redis caching
- Database indexing
- ISR for static pages
- CDN for images
- API rate limiting

## Testing Strategy

### Unit Tests
```typescript
// Store tests
test('addItem increases cart total', () => {
  const { addItem, getState } = useCartStore()
  addItem('prod_1', 1, 1000)
  expect(getState().totalPrice).toBe(1000)
})

// Provider tests
test('createOrder returns orderId', async () => {
  const result = await razorpayProvider.createOrder(1000, 'INR')
  expect(result.orderId).toBeDefined()
})
```

### Integration Tests
```typescript
// API route tests with mock DB
test('POST /api/orders creates order', async () => {
  const response = await POST(mockRequest)
  expect(response.status).toBe(201)
})
```

### E2E Tests (Future)
```typescript
// Full user journey
test('User can checkout and pay', async () => {
  // Browse products → Add to cart → Checkout → Pay → Get tracking
})
```

## Security Architecture

### Current (Demo)
- ⚠️ Plaintext passwords
- ⚠️ No HTTPS
- ⚠️ No validation

### Production Implementation

**Authentication**:
```typescript
// Hash passwords
import bcrypt from 'bcrypt'
const hashedPassword = await bcrypt.hash(password, 10)

// JWT tokens
import jwt from 'jsonwebtoken'
const token = jwt.sign(payload, SECRET, { expiresIn: '1h' })
```

**Input Validation**:
```typescript
// Use Zod for validation
import { z } from 'zod'
const CreateOrderSchema = z.object({
  userId: z.string(),
  items: z.array(z.object({...})),
  totalAmount: z.number().positive(),
})
```

**API Security**:
- HTTPS only
- CORS headers
- Rate limiting
- CSRF tokens
- SQL injection prevention (Prisma)

## Deployment Architecture

```
User Browser
    ↓ HTTPS
Next.js App (Vercel/Railway/Docker)
    ↓
├── API Routes → PostgreSQL (production)
├── API Routes → Razorpay API
├── API Routes → Shiprocket API
└── Static Assets (CDN)
```

## Monitoring & Observability

### Current
- Console logs for debugging

### Production
- **Error Tracking**: Sentry
- **Performance**: Vercel Analytics
- **Logs**: ELK Stack
- **Uptime**: Statuspage
- **API Monitoring**: Datadog

## Troubleshooting

### Payment Not Processing
1. Check Razorpay API keys
2. Verify signature validation
3. Check browser console for errors

### Shipping Not Calculating
1. Verify pincode format
2. Check Shiprocket API token
3. Review error logs

### Cart Not Persisting
1. Check localStorage in browser
2. Verify Zustand persist middleware
3. Check browser console

## Future Improvements

### Caching
```typescript
// Redis cache for products
import Redis from 'ioredis'
const redis = new Redis()
const cached = await redis.get('products')
```

### Database Indexing
```prisma
model Product {
  id String @id @unique
  name String
  category String
  
  @@index([category])
  @@fulltext([name, description])
}
```

### GraphQL
```typescript
// Instead of REST, could add GraphQL
import { graphql } from 'graphql'
```

## Learning Resources

- Next.js: https://nextjs.org/docs
- React: https://react.dev
- Zustand: https://github.com/pmndrs/zustand
- TypeScript: https://www.typescriptlang.org/docs
- Razorpay: https://razorpay.com/docs
- Shiprocket: https://apidocs.shiprocket.in

---

**Questions? Check the comments in source files for detailed explanations.**
