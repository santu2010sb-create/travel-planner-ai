# Project Status

## Implemented in the current upgrade branch

- [x] Editable market reference and agency rate data layers.
- [x] Deterministic TypeScript cost engine with low/high totals, per-person/per-day values, contingency buffer and budget status.
- [x] Mutually exclusive whole-route car hire and public-to-hub transport modes.
- [x] Route round-trip plus local sightseeing distance, included/extra km handling and route toll placeholders.
- [x] Passenger mix, child food share, room count, vehicle, hotel category, season and travel style inputs.
- [x] Driving feasibility calculation based on complete driven distance, with configurable daily distance limit.
- [x] Multilingual cost labels in English, Bengali and Hindi.
- [x] AI chat frontend connected to a Google Apps Script/Gemini server-side contract.
- [x] Full Trip Builder context and deterministic estimate provenance passed to the AI backend.
- [x] Apps Script request validation, bounded conversation history and explicit rate-limit response.
- [x] Node-based Apps Script request/prompt tests and Vitest cost-engine tests.
- [x] CI formatting, production dependency audit, tests and production build.
- [x] Vite 6.4.6 and Vitest 4.1.12; latest full npm audit reports zero vulnerabilities.

## Important limitations and launch gates

- All seeded market and demo agency numeric rates remain PLACEHOLDERS. They are not verified quotes and must not be used for customer bookings.
- Cost-engine route and price coverage currently exists for eight destinations only: Darjeeling, Kalimpong, Gangtok, Digha, Puri, Sundarbans, Kashmir and Andaman. Other destination cards can show research/itinerary guidance but must not imply a supported cost estimate.
- The Apps Script source is versioned in this repository, but code changes do not automatically update the deployed web app. The live deployment must be updated and tested from the actual GitHub Pages site.
- Apps Script is a public prototype endpoint with a global daily request cap, not user authentication or per-user abuse protection.
- No live hotel/transport inventory, ticket booking, payment, confirmed reservations or agency fulfilment is integrated.
- Structured machine-validated itinerary output, destination-specific itinerary datasets, lead capture, PDF export, user accounts, saved trips and a production agency dashboard remain future work.

## Verification

The latest successful GitHub Actions run performs:

1. Production dependency audit (`npm audit --omit=dev --audit-level=high`).
2. Full dependency audit summary.
3. Prettier format check.
4. Vitest cost-engine tests.
5. Node tests for Apps Script request validation and prompt context.
6. TypeScript and Vite production build.

Run locally with:

```bash
npm ci
npm run format:check
npm test
npm run build
```
