# media tools

Generated: 2026-09-14T12:01:16.135Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## list-media

**Description:** List media (read-only metadata)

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
  "totalDocs": 10,
  "docs": [
    {
      "id": "media_1",
      "filename": "hero.jpg",
      "alt": "Hero",
      "mimeType": "image/jpeg",
      "filesize": 123456,
      "url": "/media/hero.jpg"
    }
  ]
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "totalDocs": 10,
  "page": 1,
  "limit": 3,
  "totalPages": 4,
  "docs": [
    {
      "id": "media_1",
      "filename": "hero.jpg",
      "alt": "Hero",
      "mimeType": "image/jpeg",
      "filesize": 123456,
      "url": "/media/hero.jpg"
    }
  ]
}
```

**Notes:** 

---

## get-media

**Description:** Get media by ID

**InputSchema:** `z.object({ id: string })`

**Input example:**

```json
{
  "id": "media_1"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "media_1",
  "filename": "hero.jpg",
  "alt": "Hero"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "media_1",
  "filename": "hero.jpg",
  "alt": "Hero",
  "mimeType": "image/jpeg",
  "filesize": 123456,
  "url": "/media/hero.jpg"
}
```

**Notes:** 

---

## update-media

**Description:** Update media alt text (requireApproval)

**InputSchema:** `z.object({ id: string, alt: string })`

**Input example:**

```json
{
  "id": "media_1",
  "alt": "Updated alt"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "id": "media_1",
  "alt": "Updated alt"
}
```

**Model Output (toModelOutput → slim):**

```json
{
  "id": "media_1",
  "filename": "hero.jpg",
  "alt": "Updated alt",
  "mimeType": "image/jpeg",
  "filesize": 123456,
  "url": "/media/hero.jpg"
}
```

**Notes:** requireApproval, only alt

---

