# Requirements matrix — initial increment

| Requirement | Status | Evidence / follow-up |
|---|---|---|
| Responsive web React/TypeScript and independent Vite build | Implemented | `npm run build`, `npm run lint` |
| Map-first discovery layout; responsive panel and map | Implemented as prototype | `src/App.tsx`, design tokens, responsive map canvas and three-state mobile bottom sheet; static fixture remains explicitly illustrative |
| Stable route card/marker identity and direct selection | Implemented conditionally | Live GeoJSON line and numbered destination marker share route IDs with cards; expanded hit area and overlap chooser; requires a configured MapLibre style |
| 1–10 count control | UI prototype | Range control; fixtures limited to three and disclosed |
| Category registry and multi-select UI | Partial | Structured French registry with stable IDs, synonyms, candidate tags/status caveats and unit tests; provider query mappings and i18n remain |
| KM/MI preference control | Partial | Real route distances and demonstration values display in either unit; preference persistence and full exports remain |
| Light/dark theme | UI prototype | Interface theme toggle; real map-style switching pending provider setup |
| Live geocoding and routing | Implemented conditionally | Address-to-address geocode + OSRM-compatible route adapter; distinct profile URLs are mandatory; provider configuration and contract tests remain |
| POI discovery and real category search | Implemented conditionally | Overpass-compatible adapter, bounded query builder, tag filters, deduplication, limited route ranking; endpoint intentionally blank, no provider approved/verified, OSM coverage/mappings need review |
| MapLibre real route display and direct line selection | Implemented conditionally | Requires configured style URL; overlap disambiguation and touch hit-area improvements remain |
| External navigation (Waze/Google/Apple) | Partial | Destination deep links; Waze car-only; mode-aware links, recalculation disclaimer; no origin transfer or app-open detection |
| Six languages | Not implemented | French UI only |
| Lifestyle comparison | Partial local vertical | Saved addresses, explicitly confirmed ambiguous geocodes, per-place mode/threshold, partial real route comparison; naming/comparison persistence and server sync remain |
| Delivery tours | Partial local vertical | Provisional 20-stop local draft, address choice, manual reordering, saved status and real remaining segments when configured; no optimizer, import, service times, server sync or traffic |
| Account, admin, billing, legal routes | Not implemented | Later lots; no mocked success flows |
| Backend, secrets, deployment, backups | Not implemented | No server or production deployment included |
