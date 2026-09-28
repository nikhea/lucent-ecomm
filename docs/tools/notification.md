# notification tools

Generated: 2026-09-14T12:01:16.135Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-notifications

**Description:** List notifications for a recipient

**InputSchema:** `z.object({ recipientId?: string, page: number, limit: number })`

**Input example:**

```json
{
  "recipientId": "user_1",
  "page": 1,
  "limit": 3
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 6,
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

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** 

---

## mark-notification-read

**Description:** Mark a notification as read

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "not_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "not_1",
  "read": true
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "not_1",
  "title": "Order shipped",
  "type": "order",
  "read": true,
  "recipient": "user_1",
  "createdAt": "2026-02-15T00:00:00Z"
}
```

**Notes:** update read true

---

## create-notification

**Description:** Create a notification (requireApproval)

**InputSchema:** `z.object({ recipientId: string, title: string, message: string, type: enum })`

**Input example:**

```json
{
  "recipientId": "user_1",
  "title": "Sale",
  "message": "20% off",
  "type": "promotion"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "not_new",
  "title": "Sale"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "not_new",
  "title": "Sale",
  "type": "promotion",
  "read": false,
  "recipient": "user_1",
  "createdAt": "2026-02-15T00:00:00Z"
}
```

**Notes:** requireApproval

---

