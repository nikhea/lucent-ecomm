# cart tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-carts

**Description:** List carts

**InputSchema:** `z.object({ status?: enum[active|purchased|abandoned], page: number, limit: number })`

**Input example:**

```json
{
  "status": "abandoned",
  "page": 1,
  "limit": 3
}
```

**Raw Output (execute → serializeDoc):**

```json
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
      "items": [
        {},
        {}
      ],
      "subtotal": 5000,
      "updatedAt": "2026-01-10T08:00:00Z"
    }
  ]
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** 

---

## get-cart

**Description:** Get a cart by ID

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "cart_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "cart_1",
  "status": "active",
  "items": []
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "cart_1",
  "status": "active",
  "customer": "user_1",
  "itemCount": 0,
  "subtotal": 0,
  "updatedAt": "2026-01-12T09:00:00Z"
}
```

**Notes:** depth 2

---

## update-cart

**Description:** Update a cart (requireApproval)

**InputSchema:** `z.object({ id: string, data: Record<string, string|number|boolean|null> })`

**Input example:**

```json
{
  "id": "cart_1",
  "data": {
    "status": "abandoned"
  }
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "cart_1",
  "status": "abandoned"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "cart_1",
  "status": "abandoned",
  "customer": "user_1",
  "itemCount": 2,
  "subtotal": 5000,
  "updatedAt": "2026-01-12T09:00:00Z"
}
```

**Notes:** requireApproval

---

## delete-cart

**Description:** Delete a cart (requireApproval)

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "cart_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "cart_1"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "deleted": true,
  "id": "cart_1"
}
```

**Notes:** 

---

