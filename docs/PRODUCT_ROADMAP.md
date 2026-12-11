# Travel Planner AI — Product and Delivery Roadmap

## Product direction

Build one multilingual travel-planning platform with two clear experiences:

1. **Traveller experience:** discover a destination, describe the trip, compare a realistic budget envelope, review a practical day-wise plan and export a polished itinerary.
2. **Travel-agent experience:** turn a traveller's requirements into a checked, itemised quotation, prepare a client-ready itinerary, manage enquiries and follow the booking through fulfilment.

The interface should remain simple for a first-time traveller while exposing professional controls progressively to an agent.

## Current repository baseline

- React 18, TypeScript and Vite frontend; GitHub Pages hosting.
- English, Bengali and Hindi interface foundations.
- Deterministic cost engine with origin, travel mode, passenger mix, vehicle, hotel category and season inputs.
- Agency-specific rate data architecture and a sample agency registry.
- Google Apps Script + Gemini endpoint for conversational itinerary generation.
- Wikipedia/Wikivoyage discovery and Open-Meteo forecast integrations.
- Browser print-to-PDF itinerary export.
- Destination and pricing data are not universally complete.

## Trust and data integrity rules

- Every value in `src/data/rates.json` is marked **PLACEHOLDER**. It is not a market rate, supplier quote or customer quotation.
- The records in `src/data/agencies.json` are fictional demonstration agencies. They must never be presented as real businesses or used for a customer booking.
- Agency quotations must be based on rates independently checked by the operator for the selected dates.
- Weather forecasts are short-range forecasts, not a prediction for a future trip date outside the forecast window.
- A destination guide, sample itinerary or illustrative photograph is not proof of current opening hours, attraction access or live availability.
- No feature may claim that a ticket, hotel, vehicle or tour is booked unless a real provider confirms it.

## Frontend workstreams

### A. Traveller journey

- Keep the first screen focused on origin, destination, dates, duration, passenger mix, travel mode and budget.
- Use a curated destination picker: only show destinations with a guide, three-language sample plan, rate schema and planning rules.
- Keep Kolkata as the default origin until additional origins have complete route data.
- Explain the difference between a whole-route hired car and public transport to a hub plus local transport; never charge both.
- Show low/high ranges, assumptions, rate status, last-updated date and feasibility warnings.
- Produce a polished, print-safe, multi-photo itinerary PDF with image captions and illustrative-image disclosure.
- Make the chat output structured enough to render itinerary days, costs, source links, warnings and optional alternatives consistently.

### B. Travel-agent workspace — first frontend increment

**Implemented in the current integration branch:** editable quotation lines, client/agency details, inclusions and exclusions, validity, local save/restore, print/PDF and WhatsApp summary. The trip builder can prefill a contextual AI prompt in the selected interface language. These are frontend workflows; cloud CRM, authentication, supplier inventory and live booking remain future backend work. A local enquiry board also tracks customer name, phone, destination, requested date, enquiry source and pipeline stage. Enquiry records are device-local and do not sync to an agency team.

- Collect agency and client contact details.
- Build itemised quotations with editable line items, inclusions, exclusions, validity and special terms.
- Calculate totals from the agent-entered amounts; do not silently copy placeholder estimates into a quote.
- Require the agent to confirm that prices and supplier availability were independently checked before printing or sharing.
- Provide print / Save as PDF and WhatsApp summary actions.
- Store only explicitly saved drafts in the current browser on the current device. This is a local convenience, not cloud CRM or multi-device storage.

### C. Agent operations — next frontend increments

- Enquiry pipeline: New → Contacted → Requirements captured → Quotation sent → Follow-up → Confirmed / Lost. The local frontend board now includes next follow-up dates, due-count visibility, search, stage filtering and CSV export with spreadsheet-formula protection.
- Customer and traveller profile with consent-aware contact details.
- Trip file: itinerary versions, quotation versions, supplier confirmations, payment milestones and service notes.
- Reusable package templates and agency-branded proposal layouts.
- Supplier directory with service area, vehicle/hotel inventory, rate validity and verification source.
- Calendar and follow-up reminders, with explicit status and ownership.
- Exportable operational reports; do not label local-only records as shared or backed up.

### D. Quality, usability and accessibility

- Mobile-first layout with large tap targets and clear empty/error/loading states.
- Keyboard navigation, semantic labels, visible focus and screen-reader status announcements.
- Bengali and Hindi typography and copy review across every interactive flow.
- No inert buttons, fake sign-in links, fictional contact addresses or dead-end calls to action.
- Add unit tests for cost calculations, passenger validation, quote totals, date handling and locale labels.
- CI must pass formatting, dependency audit, tests and production build before a change is merged.

## Google Apps Script work queue — deliberately deferred

Do not edit or deploy `apps-script/Code.gs` as part of the current frontend work. Collect the backend changes and deliver them as one reviewed bundle for the operator to apply later.

The future backend contract should cover:

1. Structured request and response schemas with versioning.
2. Structured itinerary JSON: trip summary, day/date, stops, transfer notes, estimated durations, conditional access flags, source references and warnings.
3. Server-side validation of all user input and all returned AI fields.
4. Retry with bounded exponential backoff for transient Gemini failures, safe timeout handling and stable user-facing error codes.
5. Provider secrets only in Script Properties; never return secrets or raw provider diagnostics.
6. Request quotas, abuse controls, request IDs and operational error logging without unnecessary personal data.
7. Lead and quote draft storage only after an explicit privacy/retention decision; access control must be designed before storing customer phone/email.
8. Idempotent create/update operations so a repeated request does not create duplicate leads or quotations.
9. Server-side agency/rate lookup with rate status, source, verified-at date and expiry handling.
10. Consent and audit events for customer contact, quote sharing and booking-status changes.
11. A versioned endpoint health check and deployment checklist.
12. Automated Apps Script tests for validation, prompt construction, response schema and provider-error mapping.

## Release gates

A feature is not complete merely because code was committed.

- **Code gate:** reviewed diff and no secrets or fictional business details presented as real.
- **Quality gate:** formatting, dependency audit, unit tests and production build pass.
- **Integration gate:** frontend/backend contract is compatible; Apps Script changes are clearly listed but not assumed deployed.
- **Usability gate:** mobile layout and primary traveller/agent workflows are exercised.
- **Release gate:** GitHub Pages deployment succeeds; live endpoint and Android Save-as-PDF are separately tested before being described as verified.

## Known limitations to close before production

- No real authentication or user accounts.
- No cloud-synchronised customer CRM or saved-trip service.
- No live ticket, hotel or vehicle inventory / booking confirmation.
- No verified universal market rates; current rate data is placeholder.
- Sample agency data is fictional.
- Current AI response is primarily free-form text; structured itinerary output is still needed.
- Google Apps Script is a prototype endpoint with a global request cap, not a production multi-tenant backend.


## Destination expansion queue — after the eight core destinations

The eight core destinations remain the current baseline: Digha, Puri, Darjeeling, Kalimpong, Gangtok/Sikkim, Sundarbans, Kashmir and Andaman.

Prepare the next destinations in this order, completing and reviewing one destination before exposing it in the traveller-facing picker.

### Phase 3 — additional Indian destinations

1. **Goa**
2. **Kerala**
3. **Himachal Pradesh** — Shimla and Manali as distinct planning areas where routing requires it.
4. **Rajasthan** — Jaipur and Udaipur as distinct planning areas where routing requires it.

### Phase 4 — international destinations

1. **Nepal**
2. **Bhutan**
3. **Thailand**
4. **Singapore**
5. **Dubai, UAE**

### Completion checklist for every destination

- Destination guide and practical travel notes in English, Bengali and Hindi.
- Day-wise sample itinerary in all three languages, with realistic transfer/rest buffers.
- Origin-to-destination transport modes and route data; do not assume Kolkata road travel is feasible for every destination.
- Cost schema covering intercity transport, local transport, accommodation, food, activities, permits/visa where applicable, toll/parking and contingency.
- Explicit PLACEHOLDER status for every unverified numeric amount; never present sample values as live fares or customer quotations.
- AI prompt guardrails, multilingual destination aliases and cost-engine normalization tests.
- Destination-specific PDF photo gallery with illustrative-image disclosure.
- Safety, permit/visa, seasonal access, weather and local-transport caveats that must be verified before travel.
- Formatting, tests, dependency audit, production build and mobile workflow review.

A destination must NOT appear in the traveller-facing dropdown until its guide, three-language itinerary, route/cost schema, AI safeguards, PDF assets and tests are complete. Keep Kolkata as the default origin until another origin has complete verified route data.