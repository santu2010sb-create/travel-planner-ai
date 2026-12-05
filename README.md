# Travel Planner AI

A free-first, multilingual travel-planning PWA starter for India and international travellers, with a future agency portal.

## Phase 1 status

- React + TypeScript + Vite scaffold
- Responsive travel-planning UI
- English, Bengali and Hindi UI language switcher
- Interactive trip form and illustrative itinerary preview
- Illustrative budget breakdown
- No API keys, paid services or backend required to run this phase

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- VS Code (recommended)

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The build output is in `dist/`.

## GitHub setup

1. Create a new empty repository named `travel-planner-ai` in your GitHub account.
2. Extract this ZIP and open the `travel-planner-ai` folder in VS Code.
3. Open the VS Code terminal and run:

```bash
git init
git add .
git commit -m "Phase 1: initial Travel Planner AI UI"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/travel-planner-ai.git
git push -u origin main
```

Replace `YOUR-GITHUB-USERNAME` with your GitHub username.

## Cloudflare Pages

After pushing to GitHub, create a Cloudflare Pages project and connect this repository.

- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables: none required for Phase 1

## Planned next phases

- Phase 2: Supabase authentication, profiles, database schema and RLS
- Phase 3: AI trip generation through a server-side/edge function
- Phase 4: destination, hotel, transport and map integrations
- Phase 5: travel agency portal, enquiries and admin tools
- Phase 6: PWA installability, testing and launch hardening

## Important

Phase 1 itinerary and budget figures are sample UI content, not live travel prices or confirmed availability. Do not publish real API secrets in frontend code or GitHub. Supabase service-role keys and AI provider keys must only be used server-side.
