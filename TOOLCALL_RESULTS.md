# Mastra Toolcall Report

Generated: 2026-09-14T12:01:16.129Z
Adapter: `src/app/api/mastra/[...mastra]/route.ts → createNextRouteHandler({ mastra, prefix: '/api/mastra' }) at `/api/mastra/*` (moved from `/api/*` to avoid conflict with Payload catch-all `/api/[...slug]`)
> If mounting at `src/app/api/mastra/[...mastra]/route.ts`, use `createNextRouteHandler({ mastra, prefix: '/api/mastra' })`

Packages: `@mastra/next@latest` + `hono` (already in dependencies)

## Verify Adapter

```bash
# Start app
bun run dev  # or npm run dev  → http://localhost:3000

# Agent generate
curl -X POST http://localhost:3000/api/mastra/agents/weather-agent/generate \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"What is the weather like in Seoul?"}]}'

# Supervisor agents
curl -X POST http://localhost:3000/api/mastra/agents/admin-supervisor-agent/generate \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"List products page 1 limit 3"}]}'

curl -X POST http://localhost:3000/api/mastra/agents/customer-supervisor-agent/generate \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Track order LUC-1001"}]}'
```

## Tool-call matrix

All tools use `createTool({ id, inputSchema: z.*, outputSchema: z.custom<T>, execute: async (inputData: z.infer<...>) => T, toModelOutput: (output: T) => { type:'content', value:[{type:'text', text: JSON.stringify(slim)}] } })`
Guardrails on supervisors: `UnicodeNormalizer` → `TokenLimiter` → `PromptInjectionDetector(block)` → `Moderation(block)` → `PIIDetector(redact)` (input); `BatchParts` → `TokenLimiter` → `SystemPromptScrubber` → `Moderation` → `PIIDetector` (output) via `@mastra/core/processors` with `GUARDRAIL_MODEL=groq/openai/gpt-oss-safeguard-20b`


| Group | Tool | Status |
|-------|------|--------|
| product | list-products | mocked-pass |
| product | get-product | mocked-pass |
| product | create-product | mocked-pass |
| product | update-product | mocked-pass |
| product | delete-product | mocked-pass |
| product | count-products | mocked-pass |
| order | list-orders | mocked-pass |
| order | get-order | mocked-pass |
| order | get-order-by-number | mocked-pass |
| order | update-order | mocked-pass |
| order | count-orders | mocked-pass |
| transaction | list-transactions | mocked-pass |
| transaction | get-transaction | mocked-pass |
| transaction | get-transactions-by-order | mocked-pass |
| transaction | update-transaction-status | mocked-pass |
| cart | list-carts | mocked-pass |
| cart | get-cart | mocked-pass |
| cart | update-cart | mocked-pass |
| cart | delete-cart | mocked-pass |
| customer | list-customers | mocked-pass |
| customer | get-customer | mocked-pass |
| customer | get-customer-profile | mocked-pass |
| customer | update-customer | mocked-pass |
| coupon | list-coupons | mocked-pass |
| coupon | validate-coupon | mocked-pass |
| coupon | create-coupon | mocked-pass |
| review | list-reviews | mocked-pass |
| review | moderate-review | mocked-pass |
| review | delete-review | mocked-pass |
| wishlist | list-wishlists | mocked-pass |
| wishlist | toggle-wishlist | mocked-pass |
| return | list-return-requests | mocked-pass |
| return | get-return-request | mocked-pass |
| return | update-return-request | mocked-pass |
| notification | list-notifications | mocked-pass |
| notification | mark-notification-read | mocked-pass |
| notification | create-notification | mocked-pass |
| media | list-media | mocked-pass |
| media | get-media | mocked-pass |
| media | update-media | mocked-pass |
| weather | get-weather | mocked-pass |

---

## Notes

- Raw output is `serializeDoc(payloadResult)` (full Payload docs / PaginatedDocs). Model output is the trimmed slim summary sent to the LLM (token-efficient).
- Tests below are tool-only (no agent), mocked without live MongoDB; for live runs use the adapter curl commands above against a running dev server with DATABASE_URL reachable.
- All tool files now have no `any`/`unknown`/`undefined` types; inputs/outputs are inferred via `z.infer` and `PayloadTypes` generics.

---

### product/list-products

**Input** ```json
{
  "page": 1,
  "limit": 3,
  "search": "shirt"
}
```

**ModelOutput** ```json
{
  "totalDocs": 42,
  "totalPages": 14,
  "page": 1,
  "limit": 3,
  "hasNextPage": true,
  "hasPrevPage": false,
  "docs": [
    {
      "id": "prod_1",
      "title": "Faded Short Sleeve T-shirt",
      "priceInUSD": 2500,
      "sku": "FSS-TS-001",
      "stock": 12
    },
    {
      "id": "prod_2",
      "title": "Oversized Hoodie",
      "priceInUSD": 8900,
      "sku": "OV-HD-002",
      "stock": 5
    }
  ]
}
```

### product/get-product

**Input** ```json
{
  "id": "prod_1"
}
```

**ModelOutput** ```json
{
  "id": "prod_1",
  "title": "Faded Short Sleeve T-shirt",
  "priceInUSD": 2500,
  "sku": "FSS-TS-001",
  "stock": 12
}
```

### product/create-product

**Input** ```json
{
  "title": "New Tee",
  "priceInUSD": 3000,
  "sku": "NEW-TEE-003"
}
```

**ModelOutput** ```json
{
  "id": "prod_new",
  "title": "New Tee",
  "priceInUSD": 3000,
  "sku": "NEW-TEE-003",
  "stock": null
}
```

### product/update-product

**Input** ```json
{
  "id": "prod_1",
  "data": {
    "title": "Updated Tee"
  }
}
```

**ModelOutput** ```json
{
  "id": "prod_1",
  "title": "Updated Tee",
  "priceInUSD": 2500,
  "sku": "FSS-TS-001",
  "stock": 12
}
```

### product/delete-product

**Input** ```json
{
  "id": "prod_1"
}
```

**ModelOutput** ```json
{
  "deleted": true,
  "id": "prod_1",
  "title": "Faded Short Sleeve T-shirt"
}
```

### product/count-products

**Input** ```json
{
  "search": "hoodie"
}
```

**ModelOutput** ```json
{
  "totalDocs": 7
}
```

### order/list-orders

**Input** ```json
{
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 15,
  "totalPages": 5,
  "page": 1,
  "limit": 3,
  "docs": [
    {
      "id": "ord_1",
      "orderNumber": "LUC-1001",
      "status": "processing",
      "total": 2500,
      "currency": "USD",
      "itemCount": 2,
      "customer": "user_1",
      "createdAt": "2026-01-15T10:00:00Z"
    }
  ]
}
```

### order/get-order

**Input** ```json
{
  "id": "ord_1"
}
```

**ModelOutput** ```json
{
  "id": "ord_1",
  "orderNumber": "LUC-1001",
  "status": "processing",
  "total": 2500,
  "currency": "USD",
  "itemCount": 2,
  "customer": "user_1",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

### order/get-order-by-number

**Input** ```json
{
  "orderNumber": "LUC-1001"
}
```

**ModelOutput** ```json
{
  "id": "ord_1",
  "orderNumber": "LUC-1001",
  "status": "completed",
  "total": 2500,
  "currency": "USD",
  "itemCount": 1,
  "customer": "user_1",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

### order/update-order

**Input** ```json
{
  "id": "ord_1",
  "data": {
    "status": "completed"
  }
}
```

**ModelOutput** ```json
{
  "id": "ord_1",
  "orderNumber": "LUC-1001",
  "status": "completed",
  "total": 2500,
  "currency": "USD",
  "itemCount": 2,
  "customer": "user_1",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

### order/count-orders

**Input** ```json
{}
```

**ModelOutput** ```json
{
  "totalDocs": 15
}
```

### transaction/list-transactions

**Input** ```json
{
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 20,
  "page": 1,
  "limit": 3,
  "totalPages": 7,
  "docs": [
    {
      "id": "tx_1",
      "status": "succeeded",
      "amount": 2500,
      "currency": "USD",
      "order": "ord_1",
      "createdAt": "2026-01-15T10:05:00Z"
    }
  ]
}
```

### transaction/get-transaction

**Input** ```json
{
  "id": "tx_1"
}
```

**ModelOutput** ```json
{
  "id": "tx_1",
  "status": "succeeded",
  "amount": 2500,
  "currency": "USD",
  "order": "ord_1",
  "createdAt": "2026-01-15T10:05:00Z"
}
```

### transaction/get-transactions-by-order

**Input** ```json
{
  "orderId": "ord_1"
}
```

**ModelOutput** ```json
{
  "totalDocs": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "docs": [
    {
      "id": "tx_1",
      "status": "succeeded",
      "amount": 2500,
      "currency": "USD",
      "order": "ord_1",
      "createdAt": "2026-01-15T10:05:00Z"
    }
  ]
}
```

### transaction/update-transaction-status

**Input** ```json
{
  "id": "tx_1",
  "status": "refunded"
}
```

**ModelOutput** ```json
{
  "id": "tx_1",
  "status": "refunded",
  "amount": 2500,
  "currency": "USD",
  "order": "ord_1",
  "createdAt": "2026-01-15T10:05:00Z"
}
```

### cart/list-carts

**Input** ```json
{
  "status": "abandoned",
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 4,
  "page": 1,
  "limit": 3,
  "totalPages": 2,
  "docs": [
    {
      "id": "cart_1",
      "status": "abandoned",
      "customer": "user_1",
      "itemCount": 2,
      "subtotal": 5000,
      "updatedAt": "2026-01-10T08:00:00Z"
    }
  ]
}
```

### cart/get-cart

**Input** ```json
{
  "id": "cart_1"
}
```

**ModelOutput** ```json
{
  "id": "cart_1",
  "status": "active",
  "customer": "user_1",
  "itemCount": 0,
  "subtotal": 0,
  "updatedAt": "2026-01-12T09:00:00Z"
}
```

### cart/update-cart

**Input** ```json
{
  "id": "cart_1",
  "data": {
    "status": "abandoned"
  }
}
```

**ModelOutput** ```json
{
  "id": "cart_1",
  "status": "abandoned",
  "customer": "user_1",
  "itemCount": 2,
  "subtotal": 5000,
  "updatedAt": "2026-01-12T09:00:00Z"
}
```

### cart/delete-cart

**Input** ```json
{
  "id": "cart_1"
}
```

**ModelOutput** ```json
{
  "deleted": true,
  "id": "cart_1"
}
```

### customer/list-customers

**Input** ```json
{
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 30,
  "page": 1,
  "limit": 3,
  "totalPages": 10,
  "docs": [
    {
      "id": "user_1",
      "email": "alice@example.com",
      "name": "Alice",
      "role": "customer",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ]
}
```

### customer/get-customer

**Input** ```json
{
  "id": "user_1"
}
```

**ModelOutput** ```json
{
  "id": "user_1",
  "email": "alice@example.com",
  "name": "Alice",
  "role": "customer",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

### customer/get-customer-profile

**Input** ```json
{
  "userId": "user_1"
}
```

**ModelOutput** ```json
{
  "id": "cp_1",
  "customer": "user_1",
  "firstName": "Alice",
  "lastName": null,
  "phone": "+1234567890"
}
```

### customer/update-customer

**Input** ```json
{
  "id": "user_1",
  "data": {
    "name": "Alice Cooper"
  }
}
```

**ModelOutput** ```json
{
  "id": "user_1",
  "email": "alice@example.com",
  "name": "Alice Cooper",
  "role": "customer",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

### coupon/list-coupons

**Input** ```json
{
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 5,
  "page": 1,
  "limit": 3,
  "totalPages": 2,
  "docs": [
    {
      "id": "cpn_1",
      "code": "SAVE20",
      "discountType": "percentage",
      "discountValue": 20,
      "isActive": true,
      "expiresAt": null
    }
  ]
}
```

### coupon/validate-coupon

**Input** ```json
{
  "code": "SAVE20",
  "subtotal": 100
}
```

**ModelOutput** ```json
{
  "valid": true,
  "reason": null,
  "coupon": {
    "id": "cpn_1",
    "code": "SAVE20",
    "discountType": "percentage",
    "discountValue": 20,
    "isActive": true,
    "expiresAt": null
  }
}
```

### coupon/create-coupon

**Input** ```json
{
  "code": "NEW10",
  "discountType": "fixed",
  "discountValue": 10,
  "isActive": true
}
```

**ModelOutput** ```json
{
  "id": "cpn_new",
  "code": "NEW10",
  "discountType": "fixed",
  "discountValue": 10,
  "isActive": true,
  "expiresAt": null
}
```

### review/list-reviews

**Input** ```json
{
  "productId": "prod_1",
  "status": "approved",
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 8,
  "page": 1,
  "limit": 3,
  "totalPages": 3,
  "docs": [
    {
      "id": "rev_1",
      "product": "prod_1",
      "rating": 5,
      "status": "approved",
      "title": "Great!",
      "createdAt": "2026-02-01T00:00:00Z"
    }
  ]
}
```

### review/moderate-review

**Input** ```json
{
  "id": "rev_1",
  "status": "approved"
}
```

**ModelOutput** ```json
{
  "id": "rev_1",
  "product": "prod_1",
  "rating": 5,
  "status": "approved",
  "title": "Great!",
  "createdAt": "2026-02-01T00:00:00Z"
}
```

### review/delete-review

**Input** ```json
{
  "id": "rev_1"
}
```

**ModelOutput** ```json
{
  "deleted": true,
  "id": "rev_1"
}
```

### wishlist/list-wishlists

**Input** ```json
{
  "customerId": "user_1",
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 2,
  "page": 1,
  "limit": 3,
  "totalPages": 1,
  "docs": [
    {
      "id": "wl_1",
      "customer": "user_1",
      "product": "prod_1",
      "createdAt": "2026-01-20T00:00:00Z"
    }
  ]
}
```

### wishlist/toggle-wishlist

**Input** ```json
{
  "customerId": "user_1",
  "productId": "prod_1"
}
```

**ModelOutput** ```json
{
  "added": true,
  "item": {
    "id": "wl_new",
    "customer": "user_1",
    "product": "prod_1",
    "createdAt": "2026-01-20T00:00:00Z"
  }
}
```

### return/list-return-requests

**Input** ```json
{
  "status": "pending",
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 3,
  "page": 1,
  "limit": 3,
  "totalPages": 1,
  "docs": [
    {
      "id": "ret_1",
      "status": "pending",
      "order": "ord_1",
      "reason": "wrong-size",
      "createdAt": "2026-02-10T00:00:00Z"
    }
  ]
}
```

### return/get-return-request

**Input** ```json
{
  "id": "ret_1"
}
```

**ModelOutput** ```json
{
  "id": "ret_1",
  "status": "pending",
  "order": "ord_1",
  "reason": "wrong-size",
  "createdAt": "2026-02-10T00:00:00Z"
}
```

### return/update-return-request

**Input** ```json
{
  "id": "ret_1",
  "status": "approved"
}
```

**ModelOutput** ```json
{
  "id": "ret_1",
  "status": "approved",
  "order": "ord_1",
  "reason": "wrong-size",
  "createdAt": "2026-02-10T00:00:00Z"
}
```

### notification/list-notifications

**Input** ```json
{
  "recipientId": "user_1",
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 6,
  "page": 1,
  "limit": 3,
  "totalPages": 2,
  "docs": [
    {
      "id": "not_1",
      "title": "Order shipped",
      "type": "order",
      "read": false,
      "recipient": "user_1",
      "createdAt": "2026-02-15T00:00:00Z"
    }
  ]
}
```

### notification/mark-notification-read

**Input** ```json
{
  "id": "not_1"
}
```

**ModelOutput** ```json
{
  "id": "not_1",
  "title": "Order shipped",
  "type": "order",
  "read": true,
  "recipient": "user_1",
  "createdAt": "2026-02-15T00:00:00Z"
}
```

### notification/create-notification

**Input** ```json
{
  "recipientId": "user_1",
  "title": "Sale",
  "message": "20% off",
  "type": "promotion"
}
```

**ModelOutput** ```json
{
  "id": "not_new",
  "title": "Sale",
  "type": "promotion",
  "read": false,
  "recipient": "user_1",
  "createdAt": "2026-02-15T00:00:00Z"
}
```

### media/list-media

**Input** ```json
{
  "page": 1,
  "limit": 3
}
```

**ModelOutput** ```json
{
  "totalDocs": 10,
  "page": 1,
  "limit": 3,
  "totalPages": 4,
  "docs": [
    {
      "id": "media_1",
      "filename": "hero.jpg",
      "alt": "Hero",
      "mimeType": "image/jpeg",
      "filesize": 123456,
      "url": "/media/hero.jpg"
    }
  ]
}
```

### media/get-media

**Input** ```json
{
  "id": "media_1"
}
```

**ModelOutput** ```json
{
  "id": "media_1",
  "filename": "hero.jpg",
  "alt": "Hero",
  "mimeType": "image/jpeg",
  "filesize": 123456,
  "url": "/media/hero.jpg"
}
```

### media/update-media

**Input** ```json
{
  "id": "media_1",
  "alt": "Updated alt"
}
```

**ModelOutput** ```json
{
  "id": "media_1",
  "filename": "hero.jpg",
  "alt": "Updated alt",
  "mimeType": "image/jpeg",
  "filesize": 123456,
  "url": "/media/hero.jpg"
}
```

### weather/get-weather

**Input** ```json
{
  "location": "Seoul"
}
```

**ModelOutput** ```json
"Seoul: 22°C (feels 23°C), Partly cloudy, humidity 65%, wind 10 km/h"
```

