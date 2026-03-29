# Contributing to the Gravel Race Directory

Thanks for helping keep this accurate. Contributions of all sizes are welcome — from fixing a wrong date to adding a whole region's worth of races.

## Ways to contribute

- **Add a missing race** — the most valuable thing you can do
- **Fix stale data** — dates, registration status, URLs that have changed
- **Improve an existing entry** — add elevation, prize money, better description
- **Report an issue** — if you spot something wrong but don't want to edit JSON, open an issue

---

## Adding or editing a race

### 1. Fork and clone

```bash
git clone https://github.com/YOUR_USERNAME/gravel-race-directory
```

### 2. Edit `data/races.json`

Add your race to the array. Copy an existing entry as a starting point.

**Required fields:** `id`, `name`, `dates`, `location` (city + country), `distances` (miles + km), `website`

See [data/SCHEMA.md](data/SCHEMA.md) for the full field reference.

### 3. Follow these conventions

**`id`** — lowercase, hyphenated slug of the race name
```
"unbound-gravel"
"belgian-waffle-ride-cedar-city"
```

**`dates`** — use `YYYY-MM-DD` format. Multi-day events get a `start` + `end`. Use `label` to clarify.
```json
{ "start": "2025-06-07", "end": "2025-06-08", "label": "Race Weekend" }
```

**`distances`** — always include both `miles` and `km`. Round km to nearest whole number.
```json
{ "miles": 100, "km": 161, "label": "100" }
```

**`country`** — use [ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) codes (`US`, `GB`, `DE`, `AU`, etc.)

**`registration_status`** — one of: `open`, `closed`, `waitlist`, `announced`, `unknown`

**`prize_money.total_usd`** — convert to USD if the race pays in another currency. Note the original currency in the `currency` field.

### 4. Validate your entry

Make sure your JSON is valid before opening a PR. You can paste it into [jsonlint.com](https://jsonlint.com) or run:

```bash
node -e "JSON.parse(require('fs').readFileSync('data/races.json', 'utf8')); console.log('valid')"
```

### 5. Open a PR

**Title format:** `Add: Race Name` or `Fix: Race Name — what changed`

Examples:
- `Add: Gravel Worlds Nebraska`
- `Fix: Unbound Gravel 2026 — updated dates`
- `Fix: SBT GRVL — registration now open`

In the PR description, link to a source (race website, social post, BikeReg listing) so reviewers can verify.

---

## What makes a good entry

- **Source your data.** Link to the official race website or registration page.
- **Be precise about dates.** If only the month is confirmed, use `announced` for `registration_status` and note it in `description`.
- **Don't guess distances.** Only include distances that are officially offered.
- **Prize money should be verifiable.** Link to the official prize list if you can.

## What we don't include

- Virtual races
- Training rides or gran fondos with no competitive element
- Events that have permanently ceased

## Reporting stale data

Open an issue using the **Stale Data** template. Include:
- Race name
- What's wrong
- Source for the correct info (if you have it)

---

## Questions?

Open an issue and ask. We don't bite.
