# India Destination Expansion — Research & Implementation Plan

**Status:** Research scope prepared; destinations in this document are NOT yet enabled in the public destination picker.  
**Project rule:** India-only expansion. No invented rates, live inventory, operator endorsements or booking confirmations.

## Delivery order

The previously discussed candidate batch is retained, with practical staging so each circuit can be implemented and tested as a complete traveller journey:

1. **Goa** — North Goa / Panaji / Old Goa and South Goa as separate geographic clusters.
2. **Kerala** — Kochi → Munnar → Thekkady → Alappuzha/Kumarakom, with realistic transfer days and optional extensions.
3. **Rajasthan** — Jaipur and Udaipur as separate bases first; Jodhpur/Jaisalmer only as a longer multi-city circuit.
4. **North-East India** — Guwahati/Kaziranga, Shillong–Sohra–Dawki, and later Tawang/Ziro as separate permit-sensitive journeys.

The existing product roadmap lists East/North-East before West/Central and South. This document records the user-approved Goa/Kerala/Rajasthan candidates while keeping North-East in the same expansion programme; implementation can be split into reviewable batches.

## Destination design requirements

### Goa
- Avoid treating the whole state as one short sightseeing loop.
- Separate North Goa (e.g. Panaji, Old Goa and northern coastal belt) from South Goa; group stops by geography.
- Arrival/departure transfer time must be included. Do not assume beach activities are safe or available; follow local flags, lifeguard and weather instructions.
- For a Kolkata-origin trip, compare flight/rail access to Goa with local transport. Do not add a Kolkata-to-Goa road-car cost on top of the public-to-hub mode.
- Official reference: https://goa-tourism.com/

### Kerala
- Model the state as a route, not a single destination. Kochi, Munnar, Thekkady and Alappuzha/Kumarakom require intercity transfers and sensible overnight placement.
- Keep houseboat operation, backwater conditions, hill-road travel and monsoon-sensitive activities conditional on operator confirmation and weather.
- For Kolkata-origin trips, show air/rail to Kerala plus local transfers as a distinct mode. Do not double-charge a full-origin hired car and intercity public transport.
- Official reference: https://www.keralatourism.org/

### Rajasthan
- Start with Jaipur and Udaipur as individual destination guides. Only add Jaipur–Jodhpur–Jaisalmer–Udaipur as a multi-city circuit after route-day and transfer checks.
- Group forts, palaces, markets and museums by city and verify current visitor access, ticketing and weekly closures before assigning dates.
- Summer heat, desert excursions, fort access and any safari activity require date-specific warnings; never guarantee wildlife sightings.
- Official reference: https://www.tourism.rajasthan.gov.in/

### North-East India
- **Guwahati–Kaziranga:** treat the park visit as seasonal and permit/operator dependent; do not guarantee safari slots or wildlife sightings.
- **Shillong–Sohra–Dawki:** separate city sightseeing from longer excursions; road/weather conditions and river activities are conditional.
- **Tawang and Ziro:** do not enable until permit eligibility, route feasibility, road seasonality, altitude and acclimatisation guidance are represented clearly.
- Official references: https://assamtourism.gov.in/ , https://www.meghalayatourism.in/ , https://www.arunachaltourism.com/

## Required app implementation before enabling a destination

- Add the same destination key consistently to the English, Bengali and Hindi picker labels and descriptions.
- Add destination-specific guide/itinerary content in all three languages, with geography-aware day plans.
- Add aliases in `src/lib/costEngine.ts` and `apps-script/Code.gs`; add regression tests for English, Bengali and Hindi names.
- Add the destination cost schema only with explicit `PLACEHOLDER` provenance until distances/fares/rates are independently verified. Unknown values must not become zero-cost travel.
- Confirm route mode logic: either origin-to-destination hired car OR public transport to a hub plus local transport, never both.
- Add official/reliable links for tourism information and provider discovery. Links must not imply a provider is vetted or that availability is live.
- Include source links, caveats and illustrative-image disclosure in the exported PDF.
- Run formatting, unit tests, Apps Script tests and production build. Then test the live deployment and Android PDF separately.

## Reference directory

- Incredible India state and UT tourism directory: https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/states.html
- Goa Tourism: https://goa-tourism.com/
- Kerala Tourism: https://www.keralatourism.org/
- Rajasthan Tourism: https://www.tourism.rajasthan.gov.in/
- Assam Tourism: https://assamtourism.gov.in/
- Meghalaya Tourism: https://www.meghalayatourism.in/
- Arunachal Pradesh Tourism: https://www.arunachaltourism.com/

**Research note:** Official tourism portals are discovery and visitor-information starting points. They are not hotel, transport or sightseeing booking confirmations. Each external booking link must be checked individually before being added to the PDF.
