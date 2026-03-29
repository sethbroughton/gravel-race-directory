# Gravel Race Directory — Schema Reference

All races live in `races.json` as an array of objects. Each object follows this structure.

## Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique slug, e.g. `unbound-gravel` |
| `name` | string | Full race name |
| `dates` | array | One or more date objects (see below) |
| `location` | object | Where the race takes place (see below) |
| `distances` | array | Available race distances in both miles and km (see below) |
| `website` | string (URL) | Official race website |

## Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| `registration_url` | string (URL) | Direct link to sign up |
| `registration_status` | string | One of: `open`, `closed`, `waitlist`, `announced`, `unknown` |
| `series` | string | Series affiliation, e.g. `Life Time Grand Prix` |
| `surface` | array | Surface types: `gravel`, `dirt`, `pavement`, `singletrack`, `doubletrack`, `sand`, `mud` |
| `elevation` | object | `{ "ft": number, "m": number }` — total elevation gain |
| `prize_money` | object | Prize purse details (see below) |
| `tags` | array | Descriptive tags, e.g. `iconic`, `beginner-friendly`, `UCI`, `qualifier` |
| `description` | string | 1-2 sentence summary of the race |

---

## dates

An array of date objects. Most races have one entry; multi-day events or events with multiple wave dates can have more.

```json
"dates": [
  {
    "start": "2025-06-07",       // required, YYYY-MM-DD
    "end": "2025-06-08",         // optional, YYYY-MM-DD
    "label": "Race Weekend"      // optional, human-readable label
  }
]
```

---

## location

```json
"location": {
  "city": "Emporia",             // required
  "state": "KS",                // optional — state or province code
  "country": "US",              // required — ISO 3166-1 alpha-2
  "lat": 38.4039,               // optional — latitude
  "lng": -96.1817               // optional — longitude
}
```

---

## distances

Always provide both `miles` and `km`. Use `label` for the display name if it differs from the raw number.

```json
"distances": [
  { "miles": 100, "km": 161, "label": "100" },
  { "miles": 200, "km": 322, "label": "200" }
]
```

---

## prize_money

```json
"prize_money": {
  "total_usd": 150000,                          // Total purse converted to USD
  "currency": "USD",                            // ISO 4217 currency code
  "notes": "Equal prize split men/women"        // Optional context
}
```

---

## Common Tags

| Tag | Meaning |
|-----|---------|
| `iconic` | Historic or bucket-list race |
| `beginner-friendly` | Accessible distances and terrain |
| `competitive` | Strong pro/elite field |
| `UCI` | Union Cycliste Internationale sanctioned |
| `qualifier` | Qualifies for another event |
| `multi-day` | Spans multiple days |
| `ultra` | 200+ miles |
| `self-supported` | No external support allowed |
| `mixed-surface` | Significant non-gravel sections |
| `bucket-list` | Must-do race |

---

## Adding a Race

1. Copy an existing entry from `races.json`
2. Give it a unique `id` slug
3. Fill in all required fields
4. Validate against `schema.json`
5. Submit a PR
