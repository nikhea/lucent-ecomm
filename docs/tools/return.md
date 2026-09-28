# return tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-return-requests

**Description:** List return requests

**InputSchema:** `z.object({ status?: enum, page: number, limit: number })`

**Input example:**

```json
{
  "status": "pending",
  "page": 1,
  "limit": 3
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 3,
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

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** 

---

## get-return-request

**Description:** Get a return request by ID

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "ret_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "ret_1",
  "status": "pending"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "ret_1",
  "status": "pending",
  "order": "ord_1",
  "reason": "wrong-size",
  "createdAt": "2026-02-10T00:00:00Z"
}
```

**Notes:** depth 2

---

## update-return-request

**Description:** Update return request status (requireApproval)

**InputSchema:** `z.object({ id: string, status: enum[pending|approved|rejected|completed] })`

**Input example:**

```json
{
  "id": "ret_1",
  "status": "approved"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "ret_1",
  "status": "approved"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "ret_1",
  "status": "approved",
  "order": "ord_1",
  "reason": "wrong-size",
  "createdAt": "2026-02-10T00:00:00Z"
}
```

**Notes:** requireApproval

---

