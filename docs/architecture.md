# Architecture: current incremental build

## Runtime boundaries

- **React/TypeScript client:** Vite entry is `src/main.tsx`; view orchestration is currently in `src/App.tsx`. Feature modules are separated into `features/discovery`, `features/map`, `features/lifestyle`, and `features/delivery`.
- **Provider adapters:** `services/providers.ts` owns external geocoder/routing calls, strict response validation, WGS84 `[lon,lat]`, cancellation propagation and a 12-second timeout. Provider URLs are fixed at build time from public configuration; no user-controlled URL proxy exists.
- **Map renderer:** MapLibre is loaded only when a style is configured. GeoJSON route source and line layer are reinstalled with a recreated style. Real route cards and map IDs are the same stable app IDs.
- **Catalogue:** `catalog.ts` is the single French registry for labels, stable IDs, synonyms, candidate OSM tags and mapping caveats. Candidate tags are not a promise that a provider returns a matching POI.
- **Units:** internal route distances remain meters and durations seconds; `lib/units.ts` owns presentation conversion.
- **Local drafts:** lifestyle addresses and delivery tour stops are persisted in browser localStorage on this device only. There is no authenticated account, server sync, encryption-at-rest guarantee, cross-device recovery or backup. Shared-device users should remove private records. No address is sent to analytics by this prototype.

## Operational limitations and next architectural seams

The current feature UI keeps transient state in React and localStorage. Next work should extract typed domain stores and APIs, add versioned local schemas and migration/validation, then implement server persistence behind authenticated ownership controls. Provider calls are browser-side and require provider CORS; production should assess server-side proxying, abuse controls, provider terms and quota before exposing commercial use. Do not put secrets in Vite variables.

The POI adapter exists but no provider endpoint is configured or approved. No routing fallback, traffic provider, account/OAuth, billing, emails, admin authorization, consent system, legal entity, production hosting, backup, or restore process exists. `MapLibre GL JS` is the renderer; the cartographic style/tiles remain a separately licensed and configured dependency.
