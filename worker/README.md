# Free AI backend setup

The GitHub Pages site is static and must not contain provider API keys. The first AI prototype uses a Cloudflare Worker (free plan) as a small server-side gateway, Gemini API from Google AI Studio, and public Wikivoyage research.

## Current prototype scope

- Endpoint: `POST /api/plan`
- Retrieves up to three public Wikivoyage search extracts for the destination.
- Sends the trip details and retrieved extracts to Gemini.
- Requests a day-by-day plan, Pocket Friendly and Luxury planning budgets, attractions, culture, food, caveats and source URLs.
- Does not book hotels, tickets or transport.
- Does not claim live availability. If a price is not present in retrieved research, the model is instructed to label figures as illustrative and explain assumptions.
- English, Bengali and Hindi output.

## Free services and limitations

- Gemini API: Google AI Studio offers a free tier for selected models, with model-specific quotas. Select a model that is explicitly marked free in your AI Studio project. Free-tier prompts may be used by Google to improve its products; do not send sensitive personal data.
- Cloudflare Workers Free: currently documents 100,000 requests/day, 10 ms CPU time per request and 50 subrequests per invocation. Network wait time does not count as CPU time. Limits and eligibility can change.
- Wikivoyage: public MediaWiki API, no API key required. It is editorial content and may be incomplete or out of date.
- Weather and map research remain in the existing frontend through Open-Meteo and OpenStreetMap.

## Deploy the Worker

1. Create/sign in to a Cloudflare account and open Workers & Pages.
2. Deploy this repository's `worker/index.js` using Wrangler, or create a Worker and paste the file contents.
3. Set Worker variable `GEMINI_MODEL` to a model currently marked free in Google AI Studio.
4. In Worker Settings > Variables and Secrets, add `GEMINI_API_KEY` as a secret. Never put this key in GitHub, `.env.example`, frontend code or a public issue.
5. Deploy the Worker and copy its HTTPS URL.
6. Set the frontend's `VITE_TRAVEL_API_URL` to that URL plus `/api/plan` in the GitHub Pages build environment. GitHub Pages does not provide private runtime secrets; the endpoint URL is public and the Worker must enforce its own origin, validation and abuse controls.

The current Worker CORS allowlist is the GitHub Pages origin for this repository. If the site moves to a custom domain, update the allowlist before deployment.

## Security notes

The Worker validates required fields, limits message and body sizes, restricts CORS to the published site and applies a best-effort per-isolate rate limit. The in-memory rate limit is not a durable global quota; add a Cloudflare rate-limiting rule or durable shared store before public production use. Never treat CORS as authentication.

## Next steps

1. Connect the frontend chat to this endpoint.
2. Add a structured itinerary and dual-budget schema with deterministic calculations.
3. Add PDF export.
4. Add broader search sources and date-specific price verification. Do not label indicative prices as live quotes.
