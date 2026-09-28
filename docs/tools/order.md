# order tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-orders

**Description:** List orders with pagination

**InputSchema:** `z.object({ page: number, limit: number })`

**Input example:**

```json
{
  "page": 1,
  "limit": 3
}
```

**Raw Output (execute → serializeDoc):**

```json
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
      "amount": 2500,
      "currency": "USD",
      "items": [
        {},
        {}
      ],
      "customer": "user_1",
      "createdAt": "2026-01-15T10:00:00Z"
    }
  ]
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** payload.find orders depth 2

---

## get-order

**Description:** Get an order by ID

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "ord_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "ord_1",
  "orderNumber": "LUC-1001",
  "status": "processing",
  "amount": 2500
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** 

---

## get-order-by-number

**Description:** Get an order by orderNumber

**InputSchema:** `z.object({ orderNumber: string })`

**Input example:**

```json
{
  "orderNumber": "LUC-1001"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "ord_1",
  "orderNumber": "LUC-1001",
  "status": "completed"
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** where orderNumber equals

---

## update-order

**Description:** Update order status/details (requireApproval)

**InputSchema:** `z.object({ id: string, data: Record<string, string|number|boolean|null> })`

**Input example:**

```json
{
  "id": "ord_1",
  "data": {
    "status": "completed"
  }
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "ord_1",
  "status": "completed"
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** requireApproval

---

## count-orders

**Description:** Count orders

**InputSchema:** `z.object({})`

**Input example:**

```json
{}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 15
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "totalDocs": 15
}
```

**Notes:** 

---

