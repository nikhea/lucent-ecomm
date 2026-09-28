# Live notification tools — 2026-09-14T12:07:37.614Z

Database: `mongodb://127.0.0.1/lucent`

| Tool | Status | ms | Input |
|------|--------|----|-------|
| list-notifications | pass | 3 | `{"page":1,"limit":2}` |
| list-notifications | pass | 4 | `{"recipientId":"6aa6c87eac4a857226c3b700","page":1,"limit":2}` |

---

## list-notifications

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

## list-notifications

**Input:**

```json
{
  "recipientId": "6aa6c87eac4a857226c3b700",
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

