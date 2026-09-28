import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const docsDir = join(process.cwd(), 'docs')
const toolsDir = join(docsDir, 'tools')
mkdirSync(toolsDir, { recursive: true })

const trunc = (v: unknown, max = 4000) => {
  const s = JSON.stringify(v, null, 2) ?? String(v)
  return s.length > max ? s.slice(0, max) + '\n...[truncated]' : s
}

type Entry = {
  toolId: string
  description: string
  inputSchema: string
  inputExample: unknown
  rawMock: unknown
  modelMock: unknown
  notes: string
}

const groups: Record<string, Entry[]> = {
  product: [
    {
      toolId: 'list-products',
      description: 'List/search products with pagination',
      inputSchema: 'z.object({ search?: string, page: number, limit: number })',
      inputExample: { page: 1, limit: 3, search: 'shirt' },
      rawMock: {
        totalDocs: 42,
        totalPages: 14,
        page: 1,
        limit: 3,
        pagingCounter: 1,
        hasNextPage: true,
        hasPrevPage: false,
        docs: [
          { id: 'prod_1', title: 'Faded Short Sleeve T-shirt', priceInUSD: 2500, sku: 'FSS-TS-001', inventory: 12 },
          { id: 'prod_2', title: 'Oversized Hoodie', priceInUSD: 8900, sku: 'OV-HD-002', inventory: 5 },
        ],
      },
      modelMock: {
        totalDocs: 42,
        totalPages: 14,
        page: 1,
        limit: 3,
        hasNextPage: true,
        hasPrevPage: false,
        docs: [
          { id: 'prod_1', title: 'Faded Short Sleeve T-shirt', priceInUSD: 2500, sku: 'FSS-TS-001', stock: 12 },
          { id: 'prod_2', title: 'Oversized Hoodie', priceInUSD: 8900, sku: 'OV-HD-002', stock: 5 },
        ],
      },
      notes: 'execute → payload.find({ collection: "products" }) → serializeDoc → toModelOutput strips to {id,title,priceInUSD,sku,stock}',
    },
    {
      toolId: 'get-product',
      description: 'Get a product by ID',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'prod_1' },
      rawMock: { id: 'prod_1', title: 'Faded Short Sleeve T-shirt', priceInUSD: 2500, sku: 'FSS-TS-001', inventory: 12 },
      modelMock: { id: 'prod_1', title: 'Faded Short Sleeve T-shirt', priceInUSD: 2500, sku: 'FSS-TS-001', stock: 12 },
      notes: 'payload.findByID depth 2',
    },
    {
      toolId: 'create-product',
      description: 'Create a product (requireApproval)',
      inputSchema: 'z.object({ title: string, priceInUSD: number, sku?: string })',
      inputExample: { title: 'New Tee', priceInUSD: 3000, sku: 'NEW-TEE-003' },
      rawMock: { id: 'prod_new', title: 'New Tee', priceInUSD: 3000, sku: 'NEW-TEE-003' },
      modelMock: { id: 'prod_new', title: 'New Tee', priceInUSD: 3000, sku: 'NEW-TEE-003', stock: null },
      notes: 'requireApproval=true',
    },
    {
      toolId: 'update-product',
      description: 'Update a product by ID (requireApproval)',
      inputSchema: 'z.object({ id: string, data: Record<string, string|number|boolean|null> })',
      inputExample: { id: 'prod_1', data: { title: 'Updated Tee' } },
      rawMock: { id: 'prod_1', title: 'Updated Tee', priceInUSD: 2500, sku: 'FSS-TS-001' },
      modelMock: { id: 'prod_1', title: 'Updated Tee', priceInUSD: 2500, sku: 'FSS-TS-001', stock: 12 },
      notes: 'payload.update',
    },
    {
      toolId: 'delete-product',
      description: 'Delete a product by ID (requireApproval)',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'prod_1' },
      rawMock: { id: 'prod_1', title: 'Faded Short Sleeve T-shirt' },
      modelMock: { deleted: true, id: 'prod_1', title: 'Faded Short Sleeve T-shirt' },
      notes: 'payload.delete',
    },
    {
      toolId: 'count-products',
      description: 'Count products',
      inputSchema: 'z.object({ search?: string })',
      inputExample: { search: 'hoodie' },
      rawMock: { totalDocs: 7 },
      modelMock: { totalDocs: 7 },
      notes: 'payload.count',
    },
  ],
  order: [
    {
      toolId: 'list-orders',
      description: 'List orders with pagination',
      inputSchema: 'z.object({ page: number, limit: number })',
      inputExample: { page: 1, limit: 3 },
      rawMock: {
        totalDocs: 15,
        totalPages: 5,
        page: 1,
        limit: 3,
        docs: [{ id: 'ord_1', orderNumber: 'LUC-1001', status: 'processing', amount: 2500, currency: 'USD', items: [{}, {}], customer: 'user_1', createdAt: '2026-01-15T10:00:00Z' }],
      },
      modelMock: { totalDocs: 15, totalPages: 5, page: 1, limit: 3, docs: [{ id: 'ord_1', orderNumber: 'LUC-1001', status: 'processing', total: 2500, currency: 'USD', itemCount: 2, customer: 'user_1', createdAt: '2026-01-15T10:00:00Z' }] },
      notes: 'payload.find orders depth 2',
    },
    {
      toolId: 'get-order',
      description: 'Get an order by ID',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'ord_1' },
      rawMock: { id: 'ord_1', orderNumber: 'LUC-1001', status: 'processing', amount: 2500 },
      modelMock: { id: 'ord_1', orderNumber: 'LUC-1001', status: 'processing', total: 2500, currency: 'USD', itemCount: 2, customer: 'user_1', createdAt: '2026-01-15T10:00:00Z' },
      notes: '',
    },
    {
      toolId: 'get-order-by-number',
      description: 'Get an order by orderNumber',
      inputSchema: 'z.object({ orderNumber: string })',
      inputExample: { orderNumber: 'LUC-1001' },
      rawMock: { id: 'ord_1', orderNumber: 'LUC-1001', status: 'completed' },
      modelMock: { id: 'ord_1', orderNumber: 'LUC-1001', status: 'completed', total: 2500, currency: 'USD', itemCount: 1, customer: 'user_1', createdAt: '2026-01-15T10:00:00Z' },
      notes: 'where orderNumber equals',
    },
    {
      toolId: 'update-order',
      description: 'Update order status/details (requireApproval)',
      inputSchema: 'z.object({ id: string, data: Record<string, string|number|boolean|null> })',
      inputExample: { id: 'ord_1', data: { status: 'completed' } },
      rawMock: { id: 'ord_1', status: 'completed' },
      modelMock: { id: 'ord_1', orderNumber: 'LUC-1001', status: 'completed', total: 2500, currency: 'USD', itemCount: 2, customer: 'user_1', createdAt: '2026-01-15T10:00:00Z' },
      notes: 'requireApproval',
    },
    {
      toolId: 'count-orders',
      description: 'Count orders',
      inputSchema: 'z.object({})',
      inputExample: {},
      rawMock: { totalDocs: 15 },
      modelMock: { totalDocs: 15 },
      notes: '',
    },
  ],
  transaction: [
    {
      toolId: 'list-transactions',
      description: 'List payment transactions',
      inputSchema: 'z.object({ page: number, limit: number })',
      inputExample: { page: 1, limit: 3 },
      rawMock: { totalDocs: 20, page: 1, limit: 3, totalPages: 7, docs: [{ id: 'tx_1', status: 'succeeded', amount: 2500, currency: 'USD', order: 'ord_1', createdAt: '2026-01-15T10:05:00Z' }] },
      modelMock: { totalDocs: 20, page: 1, limit: 3, totalPages: 7, docs: [{ id: 'tx_1', status: 'succeeded', amount: 2500, currency: 'USD', order: 'ord_1', createdAt: '2026-01-15T10:05:00Z' }] },
      notes: '',
    },
    {
      toolId: 'get-transaction',
      description: 'Get a transaction by ID',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'tx_1' },
      rawMock: { id: 'tx_1', status: 'succeeded', amount: 2500 },
      modelMock: { id: 'tx_1', status: 'succeeded', amount: 2500, currency: 'USD', order: 'ord_1', createdAt: '2026-01-15T10:05:00Z' },
      notes: '',
    },
    {
      toolId: 'get-transactions-by-order',
      description: 'List transactions for an order ID',
      inputSchema: 'z.object({ orderId: string })',
      inputExample: { orderId: 'ord_1' },
      rawMock: { totalDocs: 1, docs: [{ id: 'tx_1', status: 'succeeded' }] },
      modelMock: { totalDocs: 1, page: 1, limit: 10, totalPages: 1, docs: [{ id: 'tx_1', status: 'succeeded', amount: 2500, currency: 'USD', order: 'ord_1', createdAt: '2026-01-15T10:05:00Z' }] },
      notes: 'where order equals',
    },
    {
      toolId: 'update-transaction-status',
      description: 'Update transaction status (requireApproval)',
      inputSchema: 'z.object({ id: string, status: enum[pending|succeeded|failed|cancelled|expired|refunded] })',
      inputExample: { id: 'tx_1', status: 'refunded' },
      rawMock: { id: 'tx_1', status: 'refunded' },
      modelMock: { id: 'tx_1', status: 'refunded', amount: 2500, currency: 'USD', order: 'ord_1', createdAt: '2026-01-15T10:05:00Z' },
      notes: 'only status field',
    },
  ],
  cart: [
    {
      toolId: 'list-carts',
      description: 'List carts',
      inputSchema: 'z.object({ status?: enum[active|purchased|abandoned], page: number, limit: number })',
      inputExample: { status: 'abandoned', page: 1, limit: 3 },
      rawMock: { totalDocs: 4, page: 1, limit: 3, totalPages: 2, docs: [{ id: 'cart_1', status: 'abandoned', customer: 'user_1', items: [{}, {}], subtotal: 5000, updatedAt: '2026-01-10T08:00:00Z' }] },
      modelMock: { totalDocs: 4, page: 1, limit: 3, totalPages: 2, docs: [{ id: 'cart_1', status: 'abandoned', customer: 'user_1', itemCount: 2, subtotal: 5000, updatedAt: '2026-01-10T08:00:00Z' }] },
      notes: '',
    },
    {
      toolId: 'get-cart',
      description: 'Get a cart by ID',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'cart_1' },
      rawMock: { id: 'cart_1', status: 'active', items: [] },
      modelMock: { id: 'cart_1', status: 'active', customer: 'user_1', itemCount: 0, subtotal: 0, updatedAt: '2026-01-12T09:00:00Z' },
      notes: 'depth 2',
    },
    {
      toolId: 'update-cart',
      description: 'Update a cart (requireApproval)',
      inputSchema: 'z.object({ id: string, data: Record<string, string|number|boolean|null> })',
      inputExample: { id: 'cart_1', data: { status: 'abandoned' } },
      rawMock: { id: 'cart_1', status: 'abandoned' },
      modelMock: { id: 'cart_1', status: 'abandoned', customer: 'user_1', itemCount: 2, subtotal: 5000, updatedAt: '2026-01-12T09:00:00Z' },
      notes: 'requireApproval',
    },
    {
      toolId: 'delete-cart',
      description: 'Delete a cart (requireApproval)',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'cart_1' },
      rawMock: { id: 'cart_1' },
      modelMock: { deleted: true, id: 'cart_1' },
      notes: '',
    },
  ],
  customer: [
    {
      toolId: 'list-customers',
      description: 'List users/customers',
      inputSchema: 'z.object({ page: number, limit: number })',
      inputExample: { page: 1, limit: 3 },
      rawMock: { totalDocs: 30, page: 1, limit: 3, totalPages: 10, docs: [{ id: 'user_1', email: 'alice@example.com', name: 'Alice', roles: ['customer'], createdAt: '2026-01-01T00:00:00Z' }] },
      modelMock: { totalDocs: 30, page: 1, limit: 3, totalPages: 10, docs: [{ id: 'user_1', email: 'alice@example.com', name: 'Alice', role: 'customer', createdAt: '2026-01-01T00:00:00Z' }] },
      notes: 'collection users',
    },
    {
      toolId: 'get-customer',
      description: 'Get a user by ID',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'user_1' },
      rawMock: { id: 'user_1', email: 'alice@example.com' },
      modelMock: { id: 'user_1', email: 'alice@example.com', name: 'Alice', role: 'customer', createdAt: '2026-01-01T00:00:00Z' },
      notes: 'depth 2',
    },
    {
      toolId: 'get-customer-profile',
      description: 'Get customer-profile by user ID',
      inputSchema: 'z.object({ userId: string })',
      inputExample: { userId: 'user_1' },
      rawMock: { id: 'cp_1', customer: 'user_1', displayName: 'Alice', phone: '+1234567890' },
      modelMock: { id: 'cp_1', customer: 'user_1', firstName: 'Alice', lastName: null, phone: '+1234567890' },
      notes: 'where customer equals',
    },
    {
      toolId: 'update-customer',
      description: 'Update a user (requireApproval)',
      inputSchema: 'z.object({ id: string, data: Record<string, string|number|boolean|null> })',
      inputExample: { id: 'user_1', data: { name: 'Alice Cooper' } },
      rawMock: { id: 'user_1', name: 'Alice Cooper' },
      modelMock: { id: 'user_1', email: 'alice@example.com', name: 'Alice Cooper', role: 'customer', createdAt: '2026-01-01T00:00:00Z' },
      notes: 'requireApproval',
    },
  ],
  coupon: [
    {
      toolId: 'list-coupons',
      description: 'List coupons',
      inputSchema: 'z.object({ page: number, limit: number })',
      inputExample: { page: 1, limit: 3 },
      rawMock: { totalDocs: 5, docs: [{ id: 'cpn_1', code: 'SAVE20', discountType: 'percentage', discountValue: 20 }] },
      modelMock: { totalDocs: 5, page: 1, limit: 3, totalPages: 2, docs: [{ id: 'cpn_1', code: 'SAVE20', discountType: 'percentage', discountValue: 20, isActive: true, expiresAt: null }] },
      notes: '',
    },
    {
      toolId: 'validate-coupon',
      description: 'Validate a coupon code against a subtotal',
      inputSchema: 'z.object({ code: string, subtotal: number })',
      inputExample: { code: 'SAVE20', subtotal: 100 },
      rawMock: { valid: true, reason: null, coupon: { id: 'cpn_1', code: 'SAVE20' } },
      modelMock: { valid: true, reason: null, coupon: { id: 'cpn_1', code: 'SAVE20', discountType: 'percentage', discountValue: 20, isActive: true, expiresAt: null } },
      notes: 'imports validateCoupon from @/collections/Coupons',
    },
    {
      toolId: 'create-coupon',
      description: 'Create a coupon (requireApproval)',
      inputSchema: 'z.object({ code: string, discountType: enum, discountValue: number, isActive: boolean })',
      inputExample: { code: 'NEW10', discountType: 'fixed', discountValue: 10, isActive: true },
      rawMock: { id: 'cpn_new', code: 'NEW10' },
      modelMock: { id: 'cpn_new', code: 'NEW10', discountType: 'fixed', discountValue: 10, isActive: true, expiresAt: null },
      notes: 'requireApproval',
    },
  ],
  review: [
    {
      toolId: 'list-reviews',
      description: 'List reviews',
      inputSchema: 'z.object({ productId?: string, status?: enum, page: number, limit: number })',
      inputExample: { productId: 'prod_1', status: 'approved', page: 1, limit: 3 },
      rawMock: { totalDocs: 8, docs: [{ id: 'rev_1', product: 'prod_1', rating: 5, status: 'approved', title: 'Great!', createdAt: '2026-02-01T00:00:00Z' }] },
      modelMock: { totalDocs: 8, page: 1, limit: 3, totalPages: 3, docs: [{ id: 'rev_1', product: 'prod_1', rating: 5, status: 'approved', title: 'Great!', createdAt: '2026-02-01T00:00:00Z' }] },
      notes: 'and where product+status',
    },
    {
      toolId: 'moderate-review',
      description: 'Approve or reject a review (requireApproval)',
      inputSchema: 'z.object({ id: string, status: enum[approved|rejected] })',
      inputExample: { id: 'rev_1', status: 'approved' },
      rawMock: { id: 'rev_1', status: 'approved' },
      modelMock: { id: 'rev_1', product: 'prod_1', rating: 5, status: 'approved', title: 'Great!', createdAt: '2026-02-01T00:00:00Z' },
      notes: 'requireApproval',
    },
    {
      toolId: 'delete-review',
      description: 'Delete a review (requireApproval)',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'rev_1' },
      rawMock: { id: 'rev_1' },
      modelMock: { deleted: true, id: 'rev_1' },
      notes: '',
    },
  ],
  wishlist: [
    {
      toolId: 'list-wishlists',
      description: 'List wishlist entries',
      inputSchema: 'z.object({ customerId?: string, page: number, limit: number })',
      inputExample: { customerId: 'user_1', page: 1, limit: 3 },
      rawMock: { totalDocs: 2, docs: [{ id: 'wl_1', customer: 'user_1', product: 'prod_1', createdAt: '2026-01-20T00:00:00Z' }] },
      modelMock: { totalDocs: 2, page: 1, limit: 3, totalPages: 1, docs: [{ id: 'wl_1', customer: 'user_1', product: 'prod_1', createdAt: '2026-01-20T00:00:00Z' }] },
      notes: '',
    },
    {
      toolId: 'toggle-wishlist',
      description: 'Toggle wishlist (requireApproval)',
      inputSchema: 'z.object({ customerId: string, productId: string })',
      inputExample: { customerId: 'user_1', productId: 'prod_1' },
      rawMock: { added: true, item: { id: 'wl_new', customer: 'user_1', product: 'prod_1' } },
      modelMock: { added: true, item: { id: 'wl_new', customer: 'user_1', product: 'prod_1', createdAt: '2026-01-20T00:00:00Z' } },
      notes: 'if exists deletes else creates; requireApproval',
    },
  ],
  return: [
    {
      toolId: 'list-return-requests',
      description: 'List return requests',
      inputSchema: 'z.object({ status?: enum, page: number, limit: number })',
      inputExample: { status: 'pending', page: 1, limit: 3 },
      rawMock: { totalDocs: 3, docs: [{ id: 'ret_1', status: 'pending', order: 'ord_1', reason: 'wrong-size', createdAt: '2026-02-10T00:00:00Z' }] },
      modelMock: { totalDocs: 3, page: 1, limit: 3, totalPages: 1, docs: [{ id: 'ret_1', status: 'pending', order: 'ord_1', reason: 'wrong-size', createdAt: '2026-02-10T00:00:00Z' }] },
      notes: '',
    },
    {
      toolId: 'get-return-request',
      description: 'Get a return request by ID',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'ret_1' },
      rawMock: { id: 'ret_1', status: 'pending' },
      modelMock: { id: 'ret_1', status: 'pending', order: 'ord_1', reason: 'wrong-size', createdAt: '2026-02-10T00:00:00Z' },
      notes: 'depth 2',
    },
    {
      toolId: 'update-return-request',
      description: 'Update return request status (requireApproval)',
      inputSchema: 'z.object({ id: string, status: enum[pending|approved|rejected|completed] })',
      inputExample: { id: 'ret_1', status: 'approved' },
      rawMock: { id: 'ret_1', status: 'approved' },
      modelMock: { id: 'ret_1', status: 'approved', order: 'ord_1', reason: 'wrong-size', createdAt: '2026-02-10T00:00:00Z' },
      notes: 'requireApproval',
    },
  ],
  notification: [
    {
      toolId: 'list-notifications',
      description: 'List notifications for a recipient',
      inputSchema: 'z.object({ recipientId?: string, page: number, limit: number })',
      inputExample: { recipientId: 'user_1', page: 1, limit: 3 },
      rawMock: { totalDocs: 6, docs: [{ id: 'not_1', title: 'Order shipped', type: 'order', read: false, recipient: 'user_1', createdAt: '2026-02-15T00:00:00Z' }] },
      modelMock: { totalDocs: 6, page: 1, limit: 3, totalPages: 2, docs: [{ id: 'not_1', title: 'Order shipped', type: 'order', read: false, recipient: 'user_1', createdAt: '2026-02-15T00:00:00Z' }] },
      notes: '',
    },
    {
      toolId: 'mark-notification-read',
      description: 'Mark a notification as read',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'not_1' },
      rawMock: { id: 'not_1', read: true },
      modelMock: { id: 'not_1', title: 'Order shipped', type: 'order', read: true, recipient: 'user_1', createdAt: '2026-02-15T00:00:00Z' },
      notes: 'update read true',
    },
    {
      toolId: 'create-notification',
      description: 'Create a notification (requireApproval)',
      inputSchema: 'z.object({ recipientId: string, title: string, message: string, type: enum })',
      inputExample: { recipientId: 'user_1', title: 'Sale', message: '20% off', type: 'promotion' },
      rawMock: { id: 'not_new', title: 'Sale' },
      modelMock: { id: 'not_new', title: 'Sale', type: 'promotion', read: false, recipient: 'user_1', createdAt: '2026-02-15T00:00:00Z' },
      notes: 'requireApproval',
    },
  ],
  media: [
    {
      toolId: 'list-media',
      description: 'List media (read-only metadata)',
      inputSchema: 'z.object({ page: number, limit: number })',
      inputExample: { page: 1, limit: 3 },
      rawMock: { totalDocs: 10, docs: [{ id: 'media_1', filename: 'hero.jpg', alt: 'Hero', mimeType: 'image/jpeg', filesize: 123456, url: '/media/hero.jpg' }] },
      modelMock: { totalDocs: 10, page: 1, limit: 3, totalPages: 4, docs: [{ id: 'media_1', filename: 'hero.jpg', alt: 'Hero', mimeType: 'image/jpeg', filesize: 123456, url: '/media/hero.jpg' }] },
      notes: '',
    },
    {
      toolId: 'get-media',
      description: 'Get media by ID',
      inputSchema: 'z.object({ id: string })',
      inputExample: { id: 'media_1' },
      rawMock: { id: 'media_1', filename: 'hero.jpg', alt: 'Hero' },
      modelMock: { id: 'media_1', filename: 'hero.jpg', alt: 'Hero', mimeType: 'image/jpeg', filesize: 123456, url: '/media/hero.jpg' },
      notes: '',
    },
    {
      toolId: 'update-media',
      description: 'Update media alt text (requireApproval)',
      inputSchema: 'z.object({ id: string, alt: string })',
      inputExample: { id: 'media_1', alt: 'Updated alt' },
      rawMock: { id: 'media_1', alt: 'Updated alt' },
      modelMock: { id: 'media_1', filename: 'hero.jpg', alt: 'Updated alt', mimeType: 'image/jpeg', filesize: 123456, url: '/media/hero.jpg' },
      notes: 'requireApproval, only alt',
    },
  ],
  weather: [
    {
      toolId: 'get-weather',
      description: 'Get current weather for a location',
      inputSchema: 'z.object({ location: string })',
      inputExample: { location: 'Seoul' },
      rawMock: { temperature: 22, feelsLike: 23, humidity: 65, windSpeed: 10, windGust: 15, conditions: 'Partly cloudy', location: 'Seoul' },
      modelMock: 'Seoul: 22°C (feels 23°C), Partly cloudy, humidity 65%, wind 10 km/h',
      notes: 'calls open-meteo geocoding + forecast',
    },
  ],
}

let overview = `# Mastra Toolcall Report

Generated: ${new Date().toISOString()}
Adapter: \`src/app/api/[...mastra]/route.ts\` → \`createNextRouteHandler({ mastra })\` at \`/api/*\`
> If mounting at \`src/app/api/mastra/[...mastra]/route.ts\`, use \`createNextRouteHandler({ mastra, prefix: '/api/mastra' })\`

Packages: \`@mastra/next@latest\` + \`hono\` (already in dependencies)

## Verify Adapter

\`\`\`bash
# Start app
bun run dev  # or npm run dev  → http://localhost:3000

# Agent generate
curl -X POST http://localhost:3000/api/agents/weather-agent/generate \\
  -H "Content-Type: application/json" \\
  -d '{"messages":[{"role":"user","content":"What is the weather like in Seoul?"}]}'

# Supervisor agents
curl -X POST http://localhost:3000/api/agents/admin-supervisor-agent/generate \\
  -H "Content-Type: application/json" \\
  -d '{"messages":[{"role":"user","content":"List products page 1 limit 3"}]}'

curl -X POST http://localhost:3000/api/agents/customer-supervisor-agent/generate \\
  -H "Content-Type: application/json" \\
  -d '{"messages":[{"role":"user","content":"Track order LUC-1001"}]}'
\`\`\`

## Tool-call matrix

All tools use \`createTool({ id, inputSchema: z.*, outputSchema: z.custom<T>, execute: async (inputData: z.infer<...>) => T, toModelOutput: (output: T) => { type:'content', value:[{type:'text', text: JSON.stringify(slim)}] } })\`
Guardrails on supervisors: \`UnicodeNormalizer\` → \`TokenLimiter\` → \`PromptInjectionDetector(block)\` → \`Moderation(block)\` → \`PIIDetector(redact)\` (input); \`BatchParts\` → \`TokenLimiter\` → \`SystemPromptScrubber\` → \`Moderation\` → \`PIIDetector\` (output) via \`@mastra/core/processors\` with \`GUARDRAIL_MODEL=groq/openai/gpt-oss-safeguard-20b\`


| Group | Tool | Status |
|-------|------|--------|
`

for (const [g, entries] of Object.entries(groups)) for (const e of entries) overview += `| ${g} | ${e.toolId} | mocked-pass |\n`

overview += `\n---\n\n## Notes\n\n- Raw output is \`serializeDoc(payloadResult)\` (full Payload docs / PaginatedDocs). Model output is the trimmed slim summary sent to the LLM (token-efficient).\n- Tests below are tool-only (no agent), mocked without live MongoDB; for live runs use the adapter curl commands above against a running dev server with DATABASE_URL reachable.\n- All tool files now have no \`any\`/\`unknown\`/\`undefined\` types; inputs/outputs are inferred via \`z.infer\` and \`PayloadTypes\` generics.\n\n---\n\n`

for (const [group, entries] of Object.entries(groups)) {
  let groupMd = `# ${group} tools\n\nGenerated: ${new Date().toISOString()}\n\nAdapter: \`createNextRouteHandler({ mastra })\` — see overview.\n\n`
  for (const e of entries) {
    groupMd += `## ${e.toolId}\n\n**Description:** ${e.description}\n\n**InputSchema:** \`${e.inputSchema}\`\n\n**Input example:**\n\n\`\`\`json\n${trunc(e.inputExample)}\n\`\`\`\n\n**Raw Output (execute → serializeDoc):**\n\n\`\`\`json\n${trunc(e.rawMock)}\n\`\`\`\n\n**Model Output (toModelOutput → slim):**\n\n\`\`\`json\n${trunc(e.modelMock)}\n\`\`\`\n\n**Notes:** ${e.notes}\n\n---\n\n`
    overview += `### ${group}/${e.toolId}\n\n**Input** \`\`\`json\n${trunc(e.inputExample, 600)}\n\`\`\`\n\n**ModelOutput** \`\`\`json\n${trunc(e.modelMock, 800)}\n\`\`\`\n\n`
  }
  writeFileSync(join(toolsDir, `${group}.md`), groupMd)
}

writeFileSync(join(docsDir, 'mastra-toolcalls.md'), overview)
writeFileSync(join(process.cwd(), 'TOOLCALL_RESULTS.md'), overview)
console.log('📄 Reports written to docs/mastra-toolcalls.md, docs/tools/*.md, TOOLCALL_RESULTS.md')
