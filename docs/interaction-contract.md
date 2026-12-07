# Interaction contract, state and delivery

Updated 2026-12-07. This contract documents behavior now implemented and marks hard dependencies as partial instead of asserting 100% completion.

## Shared state (single owner)

`App.tsx` is the current web-shell owner for cross-view state; view-specific drafts stay in their focused workspaces. This is a single React state owner, **not a separate Redux/Zustand store**.

| State | Owner | Persistence / consumers |
|---|---|---|
| Active page (`home`, `around`, `daily`, `delivery`) | App | URL hash `#home/#search/#daily/#delivery`; browser back/forward restores view. Header, mobile tabs, drawer shortcuts follow it. |
| Theme (`auto`, `light`, `dark`) + resolved OS theme | App | `locasimple-theme` in localStorage; auto follows `prefers-color-scheme` changes. Prepaint script sets root theme before React. App, home, pages and MapLibre `dark` prop consume resolved theme. `Ctrl/Cmd+Shift+L` cycles auto → dark → light → auto. |
| Discovery search/category/subcategories, transport mode, result count, radius, units, favorites, nav provider | App | Persisted in localStorage. Search controls/results/list/markers/route ranking consume state. Favorites are local-only. |
| Live route geometry, common origin, selected route, overlap candidates | App | In memory for current session. Route list, legend, map line/marker and navigation destination use stable route IDs. |
| Lifestyle saved places and delivery stops | Feature workspace | Existing localStorage drafts. Do not imply server sync or tracking. |
| Map camera/style layers | App + MapLibre map ref | Zoom, reset, location recenter and label layer controls call map methods when a real style is loaded. In the illustrative canvas, zoom changes the grid and no real geographic center/terrain is claimed. |

### Interconnection

```text
Category query / category chooser
  -> selected category + selected subcategories -> POI adapter request
  -> actual candidates -> bounded routing requests -> sorted result rows
  -> stable route IDs shared by selected card, line, marker, legend, overlap chooser
  -> chosen destination + navigation provider -> external maps URL + recalculation notice

Theme mode -> system preference (only in auto) -> resolved `dark`
  -> all feature themes + map style URL if an authorized dark style is configured

Tab action -> hash history -> page + active nav state; popstate -> previous page
```

## Control catalog: supported behavior and caveats

| Control | Action/state and dependencies | Light/dark, input and a11y | Status / acceptance check |
|---|---|---|---|
| Main action cards | Open discovery, delivery or daily. | High-contrast card surfaces; tap/click/Enter/Space; visible focus. | Implemented. Each reaches the corresponding page. |
| Category card | Flip front/back; subcategory choice updates Discovery category and search state. | Back face inert/hidden while inactive, explicit button alternative; 460 ms reduced-motion-aware. | Implemented for first 12 catalog groups; full catalog remains in discovery category list. |
| Drawer | Opens via button/edge swipe; links navigate; theme cycles. | Dialog semantics, focus trap/return, outside click, Escape, safe-area; theme styles both modes. | Implemented; real-device edge gesture conflict with OS back navigation still needs device QA. |
| Theme selector | Cycles auto → dark → light → auto; manual preference persists. | Button has accessible name; visible in home drawer and global toolbar; Ctrl/Cmd+Shift+L. | Implemented; contrast audit and cross-component snapshot remain pending. |
| Theme auto | Reads system media preference and follows change events. | Prepaint script prevents initial white flash in modern browser. | Implemented; native secure storage is out of scope (web-only). |
| Discovery search | Filters available category names/synonyms; focus opens category chooser. | Labelled field, clear/chooser action; input query saved on device. | Implemented as category search, not place autocomplete/history. |
| Category/subcategory chooser | Selects parent or mapped child; multi-select changes adapter query. | Active/selected styling; keyboard button controls. | Implemented conditionally; POI provider is unconfigured by default, coverage not guaranteed. |
| Radius/count/mode/units/sort | Updates current search parameters; persist across reload. | Native range/select semantics; visible value and focus. | Implemented; actual results change on next explicit search, not on each slider tick. No debounce needed until automatic search is introduced. |
| GPS request | Calls browser geolocation, handles denied/unavailable/timeouts, moves camera if MapLibre exists. | User-initiated permission; manual address fallback; status toast. | Implemented conditionally; real GPS requires secure context and permission. |
| Map zoom | MapLibre `zoomIn/zoomOut`; illustrative background grid scale in demo canvas. | 44 px touch controls; names on buttons. | Implemented; illustrative map has no real geographic zoom. |
| Map layers | Toggles route destination labels in loaded MapLibre map; toggles illustrative place labels. | `aria-pressed`, accessible dynamic label; button feedback. | Implemented. Only the label layer is available; no multiple basemaps/terrain until provider style exists. |
| Recenter/reset | Geolocation recenter; reset fits actual route bounds or restores initial view. | Buttons have accessible labels; smooth ~350–450 ms, disabled when reduced motion. | Implemented conditionally on MapLibre; fallback only acts on the explicitly illustrative canvas. |
| Results/cards/markers | Selecting any stable route ID selects corresponding map feature and legend. | Number and label supplement color; marker overlap chooser available. | Implemented when real routes/style are configured. Demo fixtures are labelled fictional. |
| Nav provider selector | Google/Apple/Waze destination deep link. | Native select; Waze car-only; recalculation disclaimer. | Implemented; does not send origin/full route or detect app availability. |
| Lifestyle toggles | Active place selection changes comparison set; map/list share route IDs. | Toggle actions have labels; local draft only. | Implemented; provider-dependent results can partially fail. |
| Delivery status and ordering | Status affects remaining stop set; up/down controls reorder; route segments recompute on request. | Buttons keyboard operable, status select labelled. | Implemented; manual order only; no optimization, auto-tracking or traffic. |
| Disabled filter button | Not available until a real filter model is implemented. | Disabled state has title/help text and is not presented as active. | Explicitly partial; remove/enable when filter criteria and provider semantics are defined. |
| Language/login/account actions | Language announces French-only availability; login/signup clearly explain no account backend. | Action feedback rather than false success. | Not implemented as product features; no inert success simulation. |

## Semantic theme tokens

Defined in `src/styles.css`: `--bg-primary`, `--bg-elevated`, `--surface-primary`, `--border-primary`, `--text-primary`, `--text-secondary`, `--accent-primary`, `--accent-contrast`, `--overlay-primary`, `--blur-surface`, `--focus-ring`, `--success`, `--warning`, `--error`, `--elevation-shadow`. Dark values are selected by `html[data-theme="dark"]`; component-level feature tokens continue to coexist and need a full migration before claiming zero hard-coded colors.

MapLibre receives the resolved theme and selects `VITE_MAP_STYLE_DARK_URL` / `VITE_MAP_STYLE_LIGHT_URL`. Those variables are intentionally not populated or guessed. With no authorized styles, an honest map-provider empty state is shown.

## CI and deploy boundary

`.github/workflows/ci.yml` runs on branch pushes and pull requests to `main`: Node install, typecheck, lint, unit tests, production build, Playwright Chromium checks for all ten widths, keyboard/theme/navigation interactions, axe checks, and screenshot/trace artifact upload. A failed check fails the GitHub Actions workflow. There is no npm deploy token in source.

Vercel is connected to `pivori-app/apps-locasimple`; project build settings: `npm ci`, `npm run build`, output `dist`, framework Vite. Vercel Git integration handles preview builds for PRs and production on its configured production branch (`main`). Do not change production branch or bypass required review without approval. Manual branch deployments may be used for an authorized preview/verification; production alias promotion must be confirmed by Vercel READY/PROMOTED status and a post-deploy smoke check.

## Known gaps, owners and gates

- Browser automation source is included, but current sandbox has no Playwright browser binary; local `npm run test:e2e` has not been executed. CI is the first browser run and may expose defects that must be corrected before acceptance.
- No screenshot comparisons against a baseline, Firefox/WebKit automation, real iOS/Android devices, VoiceOver/TalkBack, production Web Vitals or rollback exercise yet.
- Theme token migration is partial; existing feature CSS contains legacy literal colors. Axe test is intended to catch serious findings on home in light/dark, not certify all screens WCAG 2.2 AA.
- Native iOS/Android apps do not exist in this repo.
- Live POI/map styles/routing remain provider-configurable and require authorized environment configuration; do not put secrets in `VITE_*`.
