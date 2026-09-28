# wishlist tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-wishlists

**Description:** List wishlist entries

**InputSchema:** `z.object({ customerId?: string, page: number, limit: number })`

**Input example:**

```json
{
  "customerId": "user_1",
  "page": 1,
  "limit": 3
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 2,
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

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** 

---

## toggle-wishlist

**Description:** Toggle wishlist (requireApproval)

**InputSchema:** `z.object({ customerId: string, productId: string })`

**Input example:**

```json
{
  "customerId": "user_1",
  "productId": "prod_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "added": true,
  "item": {
    "id": "wl_new",
    "customer": "user_1",
    "product": "prod_1"
  }
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** if exists deletes else creates; requireApproval

---

