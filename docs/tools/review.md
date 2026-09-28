# review tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-reviews

**Description:** List reviews

**InputSchema:** `z.object({ productId?: string, status?: enum, page: number, limit: number })`

**Input example:**

```json
{
  "productId": "prod_1",
  "status": "approved",
  "page": 1,
  "limit": 3
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 8,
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

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** and where product+status

---

## moderate-review

**Description:** Approve or reject a review (requireApproval)

**InputSchema:** `z.object({ id: string, status: enum[approved|rejected] })`

**Input example:**

```json
{
  "id": "rev_1",
  "status": "approved"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "rev_1",
  "status": "approved"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "rev_1",
  "product": "prod_1",
  "rating": 5,
  "status": "approved",
  "title": "Great!",
  "createdAt": "2026-02-01T00:00:00Z"
}
```

**Notes:** requireApproval

---

## delete-review

**Description:** Delete a review (requireApproval)

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "rev_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "rev_1"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "deleted": true,
  "id": "rev_1"
}
```

**Notes:** 

---

