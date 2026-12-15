# Travel Planner AI

A free-first multilingual travel-planning application for travellers and the operator. The project is being upgraded in small, build-verified phases.

## Current delivery status

### Phase 1 — local pricing data and deterministic cost engine

- Editable JSON pricing data for twelve India destinations: Darjeeling, Kalimpong, Gangtok/Sikkim, Digha, Puri, Sundarbans, Kashmir, Andaman, Shillong, Varanasi, Shimla and Manali. Digha–Puri–Darjeeling (DiPuDa) are featured first in the traveller-facing destination discovery experience. Bengali-first destination discovery is supported, with localized DiPuDa names accepted by the estimate engine.
- Vehicle classes: Sedan, Innova/Ertiga and Tempo Traveller.
- Kolkata-origin route distance, round-trip intercity fare and route toll placeholders for all twelve seeded destinations.
- Route + local sightseeing kilometres for origin-based car hire; Andaman is explicitly marked as not road-connected for origin car hire.
- Adult, child, under-age child and senior counts; configurable reduced child food/hotel shares.
- Vehicle, hotel category and season are selectable in the planner; season multipliers apply only to car and hotel lines.
- Low–high arithmetic for intercity transport, local vehicle hire, driver allowance, night halt, hotel, food, activities, permits, toll/parking and contingency.
- Per-person and per-day ranges, budget comparison, season multipliers and a visible placeholder warning.
- Vitest 4 and Vite 6.4 are used with dependency lockfile pinning; unit tests and security audit run in CI.
- AI chat uses a Google Apps Script endpoint and Gemini server-side; provider credentials remain in Script Properties.
- The chat receives the selected passenger mix, budget, vehicle, hotel category, season, travel mode, travel style and deterministic app estimate.

**Important:** Every seeded numeric rate is a `PLACEHOLDER`, not a verified quote or market rate. Do not use these values for customer quotations until the operator replaces them with verified rates.

- Travel mode exclusively selects whole-route car hire OR public transport to a hub plus local car hire; the same journey is never charged both ways.
- Room count uses all travellers as people (two per room). Under-age children receive reduced food share only; optional extra-bed charges are disabled by default.
- Unsupported starting cities and unknown destinations produce distinct messages; the origin selector lists supported cities.
- Driving feasibility warnings use the complete origin round trip plus local sightseeing distance against the configurable 500 km/day planning limit.
- Cost labels and messages are maintained separately in English, Bengali and Hindi. Bengali and Hindi spellings for all twelve seeded destinations are normalized by the deterministic cost engine.

## Formatting and checks

- Run `npm run format` to format the source files with Prettier.
- The Prettier rules are stored in `.prettierrc.json`.
- GitHub Actions also runs the formatter on `feat/**` branches and commits any Prettier corrections.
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

The `npm test` command runs both the Vitest cost-engine suite and Node-based Apps Script request/prompt validation tests.

## Deployment

GitHub Actions runs format checks, unit tests and a production build. It deploys `dist/` to GitHub Pages only from `main`; pull requests and the isolated upgrade branch are validation-only.

The AI backend is deployed separately as a Google Apps Script web app. See [Apps Script deployment and security](apps-script/README.md). Changes to `apps-script/Code.gs` do not automatically update the live endpoint.

## Roadmap

See [Product and Delivery Roadmap](docs/PRODUCT_ROADMAP.md) for the traveller/agent product plan and the deferred Google Apps Script change queue.

- Phase 2: destination-driven day-wise itinerary data; remove legacy destination-specific hard-coding.
- Phase 3: structured itinerary output and destination-specific transport/hotel data with verified sources.
- Premium trip PDF export is available from the AI itinerary card. On Android, tap Download PDF, then choose Save as PDF in the browser print sheet; desktop browsers can print or save as PDF. The export opens a dedicated print-only document, waits for the cover image, and excludes the app layout to prevent blank pages.
- A multilingual travel-agent quotation workspace supports client details, editable price lines, inclusions/exclusions, validity, local draft save/restore, print/PDF and WhatsApp summary. It deliberately does not copy PLACEHOLDER estimates into customer quotations. Drafts stay in the current browser/device and are not cloud-synchronised.
- A customer enquiry board tracks new, contacted, quotation sent, follow-up, confirmed and not-converted stages. Enquiries are also device-local only; there is no shared cloud CRM or staff access yet.
- The main trip-builder action now prepares a contextual English/Bengali/Hindi AI request using the selected origin, destination, dates, passenger mix, travel mode, vehicle, hotel, season and budget; the traveller reviews the prompt and sends it in the AI chat.
- Phase 4: lead capture, WhatsApp, call and agency fulfilment.
- Phase 5: user accounts, saved trips, PWA, offline support, accessibility and performance hardening.

## Security

Never put provider secrets in frontend code or commit them to this repository. The current Google Apps Script backend reads `GEMINI_API_KEY` and optional `GEMINI_MODEL` from Script Properties. It is a public prototype endpoint with a global daily request cap, not a user-authenticated production API. Review the deployment guide before exposing it to significant traffic.

## Destination photo assets

- Destination cards and sample itineraries use destination-specific image URLs defined in `src/App.tsx`.
- The frontend accepts either a full HTTPS image URL or a legacy Unsplash photo ID.
- External image hosts may change availability or block hotlinking; verify all twelve destination cards and sample itinerary images after each Pages deployment.
- Before commercial promotion, record each image's original source, licence or permission, attribution requirements and verification date. A working URL alone does not establish reuse rights.
- Keep each destination's card image and sample itinerary image aligned; do not reuse a different destination's photo as a fallback.

## Recent image update

- The Andaman sample itinerary now uses a dedicated Radhanagar Beach image from Wikimedia Commons. The file is listed under CC BY-SA 4.0; preserve attribution and comply with the licence before reuse.

## Deployment note

- Latest Andaman itinerary image update is merged; GitHub Actions applies Prettier formatting before the Pages build. Verify the live sample itinerary image after deployment.

