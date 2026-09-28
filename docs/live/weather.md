# Live weather tools — 2026-09-14T12:07:37.614Z

Database: `mongodb://127.0.0.1/lucent`

| Tool | Status | ms | Input |
|------|--------|----|-------|
| get-weather | pass | 2006 | `{"location":"Seoul"}` |
| get-weather | pass | 400 | `{"location":"New York"}` |

---

## get-weather

**Input:**

```json
{
  "location": "Seoul"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "temperature": 19.9,
  "feelsLike": 19.1,
  "humidity": 52,
  "windSpeed": 4.9,
  "windGust": 17.3,
  "conditions": "Clear sky",
  "location": "Seoul"
}
```

**Model Output (toModelOutput slim):**

```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "Seoul: 19.9°C (feels 19.1°C), Clear sky, humidity 52%, wind 4.9 km/h"
    }
  ]
}
```

---

## get-weather

**Input:**

```json
{
  "location": "New York"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "temperature": 19.9,
  "feelsLike": 20.1,
  "humidity": 79,
  "windSpeed": 13,
  "windGust": 32.8,
  "conditions": "Overcast",
  "location": "New York"
}
```

**Model Output (toModelOutput slim):**

```json
{
  "type": "content",
  "value": [
    {
      "type": "text",
      "text": "New York: 19.9°C (feels 20.1°C), Overcast, humidity 79%, wind 13 km/h"
    }
  ]
}
```

---

