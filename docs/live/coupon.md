# Live coupon tools — 2026-09-14T12:07:37.613Z

Database: `mongodb://127.0.0.1/lucent`

| Tool | Status | ms | Input |
|------|--------|----|-------|
| list-coupons | pass | 4 | `{"page":1,"limit":2}` |
| validate-coupon | pass | 5 | `{"code":"TEST","subtotal":100}` |
| validate-coupon | pass | 3 | `{"code":"INVALIDCODE","subtotal":100}` |

---

## list-coupons

**Input:**

```json
{
  "page": 1,
  "limit": 2
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "docs": [],
  "totalDocs": 0,
  "limit": 2,
  "totalPages": 1,
  "page": 1,
  "pagingCounter": 1,
  "hasPrevPage": false,
  "hasNextPage": false,
  "prevPage": null,
  "nextPage": null
}
```

**Model Output (toModelOutput slim):**

```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"totalDocs\":0,\"page\":1,\"limit\":2,\"totalPages\":1,\"docs\":[]}"
    }
  ]
}
```

---

## validate-coupon

**Input:**

```json
{
  "code": "TEST",
  "subtotal": 100
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "valid": false,
  "reason": "Coupon not found",
  "coupon": null
}
```

**Model Output (toModelOutput slim):**

```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"valid\":false,\"reason\":\"Coupon not found\",\"coupon\":null}"
    }
  ]
}
```

---

## validate-coupon

**Input:**

```json
{
  "code": "INVALIDCODE",
  "subtotal": 100
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "valid": false,
  "reason": "Coupon not found",
  "coupon": null
}
```

**Model Output (toModelOutput slim):**

```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "{\"valid\":false,\"reason\":\"Coupon not found\",\"coupon\":null}"
    }
  ]
}
```

---

