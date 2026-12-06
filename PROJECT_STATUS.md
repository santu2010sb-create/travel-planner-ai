# Project Status

## Phase 1 — implemented in this commit series

- [x] Editable destination and vehicle rate data in `src/data/rates.json`.
- [x] Deterministic TypeScript cost engine with low/high totals, per-person/per-day values, buffer and budget status.
- [x] Visible estimate disclaimer and last-updated date in the planner.
- [x] Unit tests for aliases, invalid inputs, totals and vehicle differences.
- [x] CI runs unit tests and production build before deployment.\n- [x] Kolkata → eight-destination route data, round-trip transport fares and route toll placeholders.\n- [x] Route round-trip + local km car calculation and included/extra km handling.\n- [x] Form controls for vehicle, hotel category, season and adult/child/senior mix.\n- [x] Configurable child age threshold and reduced shares for under-age child count.\n- [x] Seasonal multipliers restricted to car and hotel lines.

**Critical limitation:** All seeded rate numbers are PLACEHOLDERS and must be replaced with operator-verified values. They are not market quotes and must not be used for customer bookings.

- [x] Mutually exclusive travel modes, person-based room count, separate origin/destination validation, driving feasibility warnings and EN/BN/HI cost translations.\n\n## Not yet implemented

- AI parsing/chat/server-side provider integration
- Data-driven destination-specific itineraries for all destinations
- Verified live hotel/transport inventory or booking
- Lead capture and agency contact actions
- PDF export and real PWA/offline support
- Authentication and agency dashboard

## Verification

Run `npm test` and `npm run build`. GitHub Pages deploys only after the Actions workflow passes.
