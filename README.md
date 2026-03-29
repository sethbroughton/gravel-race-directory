# Gravel Race Directory

A comprehensive, community-maintained directory of gravel bike races worldwide.

**[Browse the data →](data/races.json)** | **[Add a race →](#contributing)**

---

## What's in here

- `data/races.json` — the master list of races
- `data/schema.json` — JSON Schema for validation
- `data/SCHEMA.md` — field-by-field reference for contributors

Each race entry includes name, dates, location, distances (miles + km), surfaces, elevation, prize money, and more. See [SCHEMA.md](data/SCHEMA.md) for the full spec.

## Stats

- **50+** races across **10+** countries
- Updated by the community via pull requests

## Contributing

The directory grows through community contributions. If you know a race that's missing, has wrong info, or has gone stale — please open a PR.

**→ Read [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide.**

The short version:
1. Edit `data/races.json`
2. Follow the schema in `data/SCHEMA.md`
3. Open a PR with the race name in the title

## Using the data

The data is plain JSON — use it however you like. If you build something with it, open an issue and we'll link it here.

```js
import races from './data/races.json'

const usRaces = races.filter(r => r.location.country === 'US')
const withPrizeMoney = races.filter(r => r.prize_money?.total_usd > 0)
```

## License

Data is [CC0 1.0](LICENSE) — public domain. Do whatever you want with it.
