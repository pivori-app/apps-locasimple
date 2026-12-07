# LocaSimple

Responsive React + TypeScript prototype for discovery, lifestyle comparison and manual delivery tours. Includes a category catalogue, configurable geocoding/POI/routing adapters, selectable map route cards/markers, and an explicit demo-only cartographic illustration when live results are absent.

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

Verification: `npm run typecheck && npm run lint && npm run test && npm run build`. Browser checks: `npm run test:e2e` (Playwright Chromium install required). GitHub Actions runs the quality suite on pushes and PRs; the linked Vercel Git integration provides PR previews and production builds from its configured `main` branch.

## Honest scope

This remains a prototype, not a production-ready service. With authorized providers configured in `.env.local`, discovery can geocode and route manually entered addresses, display routes on MapLibre and open a chosen destination externally. Lifestyle comparison and manual delivery tours also calculate real segments when their required profiles are configured. Provider variables are blank by default. The initial Paris illustration uses fictional sample cards and is clearly labeled; it is replaced by live route results rather than blended with them. A configurable OSM/Overpass POI adapter and real category search are implemented, but the endpoint is intentionally blank and no POI provider has been approved or verified. User accounts, server persistence, billing and production backend are not connected. Private lifestyle addresses and delivery stops are saved in browser localStorage on the current device only. No false traffic, reviews, prices or uptime claims are shown. Public Nominatim autocomplete is deliberately not configured. Never put private keys in `VITE_*` variables.

MapLibre GL JS is loaded for live routes only after an authorized style URL is configured. With no provider configuration the current canvas is an explicitly illustrative drawing, not an OSM map.

## Structure

- `src/App.tsx` — first discovery workspace and UI interactions
- `src/catalog.ts` — category catalogue source of truth (French labels, draft provider coverage)
- `src/styles.css` — semantic responsive UI styling and dark mode
- `.env.example` — public configuration placeholders only
- `docs/` — implementation boundary, provider decisions, responsive quality handoff and cross-platform QA plan (`docs/responsive-quality-handoff.md`)
