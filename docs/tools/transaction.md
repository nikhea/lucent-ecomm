# transaction tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-transactions

**Description:** List payment transactions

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

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** 

---

## get-transaction

**Description:** Get a transaction by ID

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "tx_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "tx_1",
  "status": "succeeded",
  "amount": 2500
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "tx_1",
  "status": "succeeded",
  "amount": 2500,
  "currency": "USD",
  "order": "ord_1",
  "createdAt": "2026-01-15T10:05:00Z"
}
```

**Notes:** 

---

## get-transactions-by-order

**Description:** List transactions for an order ID

**InputSchema:** `z.object({ orderId: string })`

**Input example:**

```json
{
  "orderId": "ord_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 1,
  "docs": [
    {
      "id": "tx_1",
      "status": "succeeded"
    }
  ]
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** where order equals

---

## update-transaction-status

**Description:** Update transaction status (requireApproval)

**InputSchema:** `z.object({ id: string, status: enum[pending|succeeded|failed|cancelled|expired|refunded] })`

**Input example:**

```json
{
  "id": "tx_1",
  "status": "refunded"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "tx_1",
  "status": "refunded"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "tx_1",
  "status": "refunded",
  "amount": 2500,
  "currency": "USD",
  "order": "ord_1",
  "createdAt": "2026-01-15T10:05:00Z"
}
```

**Notes:** only status field

---

