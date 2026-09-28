# weather tools

Generated: 2026-09-14T12:01:16.135Z

Adapter: `createNextRouteHandler({ mastra })` — see overview.

## get-weather

**Description:** Get current weather for a location

**InputSchema:** `z.object({ location: string })`

**Input example:**

```json
{
  "location": "Seoul"
}
```

**Raw Output (execute → serializeDoc):**

```json
{
  "temperature": 22,
  "feelsLike": 23,
  "humidity": 65,
  "windSpeed": 10,
  "windGust": 15,
  "conditions": "Partly cloudy",
  "location": "Seoul"
}
```

**Model Output (toModelOutput → slim):**

```json
"Seoul: 22°C (feels 23°C), Partly cloudy, humidity 65%, wind 10 km/h"
```

**Notes:** calls open-meteo geocoding + forecast

---

