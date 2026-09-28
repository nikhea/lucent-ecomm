# product tools

Generated: 2026-09-14T12:01:16.133Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-products

**Description:** List/search products with pagination

**InputSchema:** `z.object({ search?: string, page: number, limit: number })`

**Input example:**

```json
{
  "page": 1,
  "limit": 3,
  "search": "shirt"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 42,
  "totalPages": 14,
  "page": 1,
  "limit": 3,
  "pagingCounter": 1,
  "hasNextPage": true,
  "hasPrevPage": false,
  "docs": [
    {
      "id": "prod_1",
      "title": "Faded Short Sleeve T-shirt",
      "priceInUSD": 2500,
      "sku": "FSS-TS-001",
      "inventory": 12
    },
    {
      "id": "prod_2",
      "title": "Oversized Hoodie",
      "priceInUSD": 8900,
      "sku": "OV-HD-002",
      "inventory": 5
    }
  ]
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** execute → payload.find({ collection: "products" }) → serializeDoc → toModelOutput strips to {id,title,priceInUSD,sku,stock}

---

## get-product

**Description:** Get a product by ID

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "prod_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "prod_1",
  "title": "Faded Short Sleeve T-shirt",
  "priceInUSD": 2500,
  "sku": "FSS-TS-001",
  "inventory": 12
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "prod_1",
  "title": "Faded Short Sleeve T-shirt",
  "priceInUSD": 2500,
  "sku": "FSS-TS-001",
  "stock": 12
}
```

**Notes:** payload.findByID depth 2

---

## create-product

**Description:** Create a product (requireApproval)

**InputSchema:** `z.object({ title: string, priceInUSD: number, sku?: string })`

**Input example:**

```json
{
  "title": "New Tee",
  "priceInUSD": 3000,
  "sku": "NEW-TEE-003"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "prod_new",
  "title": "New Tee",
  "priceInUSD": 3000,
  "sku": "NEW-TEE-003"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "prod_new",
  "title": "New Tee",
  "priceInUSD": 3000,
  "sku": "NEW-TEE-003",
  "stock": null
}
```

**Notes:** requireApproval=true

---

## update-product

**Description:** Update a product by ID (requireApproval)

**InputSchema:** `z.object({ id: string, data: Record<string, string|number|boolean|null> })`

**Input example:**

```json
{
  "id": "prod_1",
  "data": {
    "title": "Updated Tee"
  }
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "prod_1",
  "title": "Updated Tee",
  "priceInUSD": 2500,
  "sku": "FSS-TS-001"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "prod_1",
  "title": "Updated Tee",
  "priceInUSD": 2500,
  "sku": "FSS-TS-001",
  "stock": 12
}
```

**Notes:** payload.update

---

## delete-product

**Description:** Delete a product by ID (requireApproval)

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "prod_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "prod_1",
  "title": "Faded Short Sleeve T-shirt"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "deleted": true,
  "id": "prod_1",
  "title": "Faded Short Sleeve T-shirt"
}
```

**Notes:** payload.delete

---

## count-products

**Description:** Count products

**InputSchema:** `z.object({ search?: string })`

**Input example:**

```json
{
  "search": "hoodie"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "totalDocs": 7
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "totalDocs": 7
}
```

**Notes:** payload.count

---

