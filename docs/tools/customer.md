# customer tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-customers

**Description:** List users/customers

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
  "totalDocs": 30,
  "page": 1,
  "limit": 3,
  "totalPages": 10,
  "docs": [
    {
      "id": "user_1",
      "email": "alice@example.com",
      "name": "Alice",
      "roles": [
        "customer"
      ],
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ]
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** collection users

---

## get-customer

**Description:** Get a user by ID

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "user_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "user_1",
  "email": "alice@example.com"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "user_1",
  "email": "alice@example.com",
  "name": "Alice",
  "role": "customer",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

**Notes:** depth 2

---

## get-customer-profile

**Description:** Get customer-profile by user ID

**InputSchema:** `z.object({ userId: string })`

**Input example:**

```json
{
  "userId": "user_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "cp_1",
  "customer": "user_1",
  "displayName": "Alice",
  "phone": "+1234567890"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "cp_1",
  "customer": "user_1",
  "firstName": "Alice",
  "lastName": null,
  "phone": "+1234567890"
}
```

**Notes:** where customer equals

---

## update-customer

**Description:** Update a user (requireApproval)

**InputSchema:** `z.object({ id: string, data: Record<string, string|number|boolean|null> })`

**Input example:**

```json
{
  "id": "user_1",
  "data": {
    "name": "Alice Cooper"
  }
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "user_1",
  "name": "Alice Cooper"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "user_1",
  "email": "alice@example.com",
  "name": "Alice Cooper",
  "role": "customer",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

**Notes:** requireApproval

---

