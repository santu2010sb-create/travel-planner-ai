# Travel Planner AI

A free-first multilingual travel-planning application for travellers and the operator. The project is being upgraded in small, build-verified phases.

## Current delivery status

### Phase 1 — local pricing data and deterministic cost engine

- Editable JSON pricing data for Darjeeling, Kalimpong, Gangtok/Sikkim, Digha, Puri, Sundarbans, Kashmir and Andaman.
- Vehicle classes: Sedan, Innova/Ertiga and Tempo Traveller.\n- Kolkata-origin route distance, round-trip intercity fare and route toll placeholders for all eight seeded destinations.\n- Route + local sightseeing kilometres for origin-based car hire; Andaman is explicitly marked as not road-connected for origin car hire.\n- Adult, child, under-age child and senior counts; configurable reduced child food/hotel shares.\n- Vehicle, hotel category and season are selectable in the planner; season multipliers apply only to car and hotel lines.
- Low–high arithmetic for intercity transport, local vehicle hire, driver allowance, night halt, hotel, food, activities, permits, toll/parking and contingency.
- Per-person and per-day ranges, budget comparison, season multipliers and a visible placeholder warning.
- Vitest unit tests run in CI.

**Important:** Every seeded numeric rate is a `PLACEHOLDER`, not a verified quote or market rate. Do not use these values for customer quotations until the operator replaces them with verified rates.

- Travel mode exclusively selects whole-route car hire OR public transport to a hub plus local car hire; the same journey is never charged both ways.\n- Room count uses all travellers as people (two per room). Under-age children receive reduced food share only; optional extra-bed charges are disabled by default.\n- Unsupported starting cities and unknown destinations produce distinct messages; the origin selector lists supported cities.\n- Driving feasibility warnings flag round-trip route averages above 500 km/day and insufficient route days.\n- Cost labels and messages are maintained separately in English, Bengali and Hindi.\n\n## Formatting and checks

- Run `npm run format` to format the source files with Prettier.
- The Prettier rules are stored in `.prettierrc.json`.
- Configure the driving feasibility threshold with `_meta.drivingKmPerDayLimit` in `src/data/rates.json`.
- Configure seasonal price adjustments per cost line with `costLineSeasonAdjusted`; intercity fares default to `false`.

## How to update rates

Edit `src/data/rates.json`:

1. Update `_meta.lastUpdated` to the date the operator verified the data (YYYY-MM-DD).
2. Replace each vehicle's `dayRate`, `includedKmPerDay`, `extraKmRate`, `driverAllowancePerDay` and `nightHaltPerNight`.
3. For each destination, update `dailyKm`, hotel low/high ranges for Budget/Standard/Premium, food, intercity transport, activities, permits and toll/parking.
4. Update seasonal low/high multipliers for off-season, normal, summer, Puja, Christmas/New Year and monsoon.
5. Keep low <= high, use INR, and record the source/verification date in your own rate-maintenance process.
6. Run `npm test` and `npm run build` before committing.

Rates are currently sample placeholders. A displayed estimate label and last-updated date are shown beside the cost preview.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

## Verify

```bash
npm test
npm run build
npm run preview
```

## Deployment

GitHub Actions builds, runs unit tests and deploys `dist/` to GitHub Pages on pushes to `main`.

## Roadmap

- Phase 2: destination-driven day-wise itinerary data; remove legacy destination-specific hard-coding.
- Phase 3: secure server-side AI parsing and chat responses (no browser API keys).
- Phase 4: lead capture, WhatsApp, call and PDF export.
- Phase 5: PWA, offline support, accessibility and performance hardening.

## Security

No AI provider key is required in Phase 1. Never put provider secrets in frontend code or commit them to this repository. Future AI calls must be proxied through a server-side function with secrets stored as environment variables.
