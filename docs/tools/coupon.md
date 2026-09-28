# coupon tools

Generated: 2026-09-14T12:01:16.134Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-coupons

**Description:** List coupons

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
  "totalDocs": 5,
  "docs": [
    {
      "id": "cpn_1",
      "code": "SAVE20",
      "discountType": "percentage",
      "discountValue": 20
    }
  ]
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** 

---

## validate-coupon

**Description:** Validate a coupon code against a subtotal

**InputSchema:** `z.object({ code: string, subtotal: number })`

**Input example:**

```json
{
  "code": "SAVE20",
  "subtotal": 100
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "valid": true,
  "reason": null,
  "coupon": {
    "id": "cpn_1",
    "code": "SAVE20"
  }
}
```

**Model Output (toModelOutput → slim):**

```json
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

**Notes:** imports validateCoupon from @/collections/Coupons

---

## create-coupon

**Description:** Create a coupon (requireApproval)

**InputSchema:** `z.object({ code: string, discountType: enum, discountValue: number, isActive: boolean })`

**Input example:**

```json
{
  "code": "NEW10",
  "discountType": "fixed",
  "discountValue": 10,
  "isActive": true
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "cpn_new",
  "code": "NEW10"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "cpn_new",
  "code": "NEW10",
  "discountType": "fixed",
  "discountValue": 10,
  "isActive": true,
  "expiresAt": null
}
```

**Notes:** requireApproval

---

