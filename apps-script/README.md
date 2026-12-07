# Google Apps Script backend (Cloudflare-free prototype)

This is an alternative server-side prototype for the GitHub Pages frontend. It keeps the Gemini API key in Google Apps Script Script Properties rather than in public GitHub code.

## Services and cost
- Google Apps Script web apps can be deployed from a Google account. Consumer-account quotas currently include 20,000 URL Fetch calls/day and a six-minute execution limit; Google may change quotas.
- Gemini API has a free tier only for selected models and subject to model-specific quotas. The default here is `gemini-3.1-flash-lite`; verify it is still marked Free in your AI Studio project before use.
- Wikivoyage research uses its public MediaWiki API.
- This is a prototype, not a production SLA. Apps Script has execution and quota limits.

## Setup (do not share your API key in chat)
1. Open https://script.google.com/ and create a new standalone project.
2. Replace the editor's `Code.gs` content with this folder's `Code.gs`.
3. In Project Settings, open Script Properties and add:
   - `GEMINI_API_KEY` = your key from https://aistudio.google.com/app/apikey
   - `GEMINI_MODEL` = `gemini-3.1-flash-lite` (only if this model is shown as Free in your account; otherwise use a currently Free text model ID)
4. Save. Choose Deploy > New deployment > Web app.
5. Execute as: Me. Who has access: Anyone. Deploy and authorize the script.
6. Copy the Web app URL ending in `/exec`. Do not paste the API key anywhere in GitHub.
7. After the browser connection test, add that public URL to `src/config.ts` as `TRAVEL_API_URL`.

## Important browser/CORS limitation
The frontend sends `text/plain` to avoid a JSON preflight request. Apps Script web apps can redirect ContentService responses; cross-origin browser behavior can vary. The deployment must be tested from the actual GitHub Pages site. If the browser blocks the response due to CORS, do not publish the AI feature as working; a different host with explicit CORS support will be required.

Apps Script does not expose arbitrary incoming request headers to a web app in a way that provides a dependable origin allowlist or per-IP rate limit. This prototype therefore uses a global daily request cap (150 calls) as a basic cost guard, not as strong abuse protection. Anyone who discovers the public endpoint may attempt to use it. Do not use this for sensitive personal data or a high-traffic public launch without adding a suitable gateway and abuse controls.

## Data and pricing rules
The assistant is instructed not to invent live prices or booking availability. Any unverified amounts must be described as illustrative estimates. The existing deterministic cost engine remains the source for app cost calculations; AI narrative must not overwrite its figures.
