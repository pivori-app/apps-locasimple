# LocaSimple — responsive quality handoff

**Version:** 2026-12-07  
**Scope actually present:** React 19 + TypeScript + Vite web app (`src/App.tsx`), CSS, MapLibre GL. This repository has no Swift, Kotlin, React Native, Capacitor or native build targets. iOS and Android therefore mean Safari/Chrome browser usage only; native-app acceptance cannot be claimed or tested from this codebase.

## Execution plan and completion state

1. Inventory screens, state flows, providers and current responsive rules — done by source inspection.
2. Apply low-risk viewport/safe-area/touch/focus hardening — implemented in `index.html` and `src/styles.css`.
3. Specify responsive architecture, screen behavior, accessibility/performance budgets, tickets and QA matrix — this handoff.
4. Run local build/lint/unit checks — passed (14 unit tests); no browser automation, device lab or real-user performance capture is installed, so visual/runtime acceptance remains **unverified**.
5. Next: add browser automation + screenshots, fix measured defects, then validate real iOS/Android/browser devices. No date is promised for lab-dependent tasks; owner is the product engineering team.

## 1. Prioritized audit

| Priority | Finding / impact | State |
|---|---|---|
| P0 | Web-only project; native iOS/Android targets do not exist. “100% native/cross-platform” is outside current deliverable. | Documented constraint; native scope requires an explicit product/stack decision. |
| P1 | Mobile discovery uses map under a bottom sheet, but the sheet/header/tabs compete for vertical space; browser chrome and home-indicator insets can clip controls. | Viewport `svh`/`dvh`, safe-area and sheet height hardening added. Device confirmation pending. |
| P1 | Delivery and daily screens have map-first stacked layouts but do not share the discovery bottom-sheet interaction. | Documented; harmonize only after usability validation (ticket RSP-02). |
| P1 | No responsive visual regression or cross-browser automation; CSS changes alone do not establish no overflow/overlap. | Pending browser test harness (RSP-01). |
| P1 | Keyboard/focus behavior, Dynamic Type/zoom, RTL, offline and interrupted provider states have not been systematically audited. | Explicit QA cases below; not certified. |
| P2 | Several map controls are illustrative/no-op without an enabled provider, and demo map/results exist. | Existing UI labels disclose prototype/demo; provider-dependent behavior must stay honest. |
| P2 | Feature CSS includes fixed/minimum map heights, viewport-based list heights and overlapping breakpoints that need visual checks at the exact widths below. | Regression matrix defined below. |
| P2 | Performance budgets (LCP/INP/CLS and animation frame pacing) have no collected field/lab evidence. | Budgets and measurement approach defined; not yet passed. |

## 2. Responsive architecture decisions

### Layout modes

- **0–800 CSS px:** mobile/tablet map-first discovery; map is the full workspace background and a scrollable sheet overlays it. Daily/delivery remain stacked map-first with their control panel below the map. Bottom navigation remains available.
- **801–1100 px:** compact two-column desktop/tablet layouts as currently defined by feature CSS; verify that the control column does not force map below 500 px usable width.
- **1101–1499 px:** standard two-column discovery, 410 px panel + flexible map; daily/delivery use a flexible control column (380–490 px) and map.
- **1500 px+:** wider discovery panel/map rules; content remains centered and capped at 1510 px.
- **320–380 px:** compact header, reduced panel padding, wrapping-safe controls; no horizontal page overflow is allowed. Horizontal scrolling is permitted only inside explicitly scrollable chip/table/map areas.

### Viewport/inset rules implemented

`viewport-fit=cover`; CSS custom properties for safe-area insets; `100svh` baseline with `100dvh` mobile sheet sizing and `100vh` fallback; safe-area-aware bottom tabs/panel; `overscroll-behavior` on page and sheet; touch-manipulation; visible keyboard focus. Reduced motion remains respected. `svh/dvh`, `env(safe-area-inset-*)`, `:has()` and `scrollbar-gutter` require browser fallback checks; primary layout still has existing media-query and `100vh` fallbacks.

### Design tokens (current + responsive contract)

| Token | Current/contract | Use |
|---|---|---|
| `--bg`, `--surface`, `--panel`, `--text`, `--muted`, `--soft`, `--border` | Defined at `.app`; dark theme overrides them. | Semantic surfaces/text, never rely on color alone for status. |
| `--blue` | `#1d4ed8` (dark `#60a5fa`) | Primary actions/focus family. Contrast must be measured per pairing before AA claim. |
| Safe insets | `--safe-top/right/bottom/left: env(..., 0px)` | Shell, tabs, sheet padding. |
| Breakpoints | 380, 520, 800, 1000, 1100, 1500 px (existing + hardening) | Do not add one-off breakpoints absent a measured failure. |
| Touch target | 44×44 CSS px target on coarse-pointer critical controls | WCAG 2.2 AA minimum target criterion is 24×24 CSS px subject to exceptions; 44 px is product target, audit actual rendered boxes. |
| Focus | 3 px `#60a5fa` outline, 2 px offset | Keyboard and switch focus visibility; verify against every surface. |
| Motion | Disable transitions/animations when reduced motion is requested | Do not animate layout/height in a way that blocks input. |

## 3. Screen/component specifications

### A. Discovery / map + search sheet

- **Goal:** choose origin/category/mode, find real provider-backed destinations, compare routes, select consistently, hand off to an external navigation app.
- **Breakpoints:** desktop two columns above 800 px; mobile map canvas behind sheet at 800 px and below. At 320/360/375/390/414 px, sheet content scrolls vertically; chips may scroll horizontally with clear affordance; no body horizontal scroll. At 768 px, validate sheet ergonomics in tablet portrait and two-column transition. 1024+ use split layout.
- **Scroll/gesture:** page itself should not scroll behind the mobile workspace; sheet is the vertical scroll container. Sheet handle button cycles peek → summary → full → peek and is also keyboard operable. Map pan/zoom belongs to map; do not hijack sheet scroll. No swipe-only actions.
- **iOS browser:** account for notch/home indicator, dynamic Safari bars, permission prompt and keyboard. Location denied/timeout must leave manual origin usable. Do not claim native app integration.
- **Android browser:** account for dynamic Chrome viewport, back navigation, location permission, keyboard resize/pan and touch hit targets. Test Chrome stable + WebView only if later embedded.
- **Desktop web:** tab order through header, search, controls, results, map controls; map does not trap keyboard focus. At 1024 split layout must retain usable panel and map widths.
- **States:** initial disclosed illustration; loading; results; partial route failures; no nearby results; geocode ambiguity; permission denied; timeout; network/provider error; canceled/replaced request; external app handoff. Offline should show explicit inability to retrieve live data, preserve entered origin/category, and offer retry—not fabricate cached live routes.
- **Accessibility:** one page H1; labelled inputs and selects; sheet toggle `aria-expanded` tracks actual expanded/full state (currently only true in full); route selection announced; markers and overlap chooser keyboard reachable; color paired with number/name; live notices via status region. Test 200% zoom and text scaling; audit contrast and minimum target size before AA claim.
- **Performance:** reserve map height; load map/provider only when needed; abort stale search requests (already present); cap route concurrency (currently 3); avoid expensive full rerenders during pan; target 60 fps interactions and thresholds in section 7.
- **Binary checks:** widths [320,360,375,390,414,768,1024,1280,1440,1920] × portrait/landscape where feasible; document intentional internal horizontal scroll; no clipping of submit/nav/tabs with keyboard shown; results/cards/marker selection remains synchronized.

### B. Daily / saved places comparison

- **Goal:** manage saved places and compare real route metrics if providers are available.
- **Breakpoints:** one-column map-first <=800; wide form/map columns above; narrow form fields wrap without pushing page wider. Evaluation table can scroll inside its own labelled region only.
- **Scroll:** page scroll on narrow screens; map has a bounded height, saved places list can scroll independently only when content exceeds its cap. Avoid nested scroll trap.
- **States:** empty list, saved place, ambiguous address, partial results, route unavailable/provider failure. Local storage is device-local; do not imply cloud sync.
- **Accessibility:** form fields have persistent labels; table uses semantic table headers or equivalent announced relationships; toggles expose pressed/checked state; status changes announced.
- **Performance:** limit rerender to changed place; no map resize loop; reserve map panel height.
- **Binary checks:** adding/removing a place works by touch and keyboard, table columns remain identifiable at 320 px, no essential data is truncated without an accessible reveal.

### C. Delivery route planning

- **Goal:** create and manage a local draft of stops; no route optimization claim unless genuinely implemented.
- **Breakpoints:** same stacked <=800 and split >800 pattern as daily; stop actions remain visible and reachable in portrait/landscape.
- **Scroll:** stop list is the main long-content region; buttons must not be clipped by bottom tabs/safe area. Do not require drag reorder without keyboard alternative.
- **States:** no stops, editable draft, invalid/ambiguous address, partial route, provider failure, offline, route calculation in progress. State/status remains explicitly local.
- **Accessibility:** stop order conveyed in text; up/down buttons available; status selector labelled; destructive clear/remove has accessible name and confirmation if irreversible.
- **Performance:** large stop lists need virtualization only if measured beyond agreed count; currently local limit is finite. Keep map geometry updates off the main thread where possible.
- **Binary checks:** 20-stop draft remains operable at 320×568, 568×320 and desktop; each stop can be reordered without drag; no false “optimized” status.

### D. Shared shell, navigation, dialogs/toasts, map controls

- **Goal:** consistent navigation and feedback across screens.
- **Breakpoints:** desktop inline nav; mobile menu and bottom tabs <=800. Header controls must not collide at 320 px. Menu dismisses on selection/Escape and exposes `aria-expanded`/`aria-controls` (needs implementation audit).
- **States:** active/inactive, focus, pressed, disabled, loading, success/error toast. Toast must not obscure primary controls; announce politely and dismiss with accessible button.
- **A11y:** keyboard Escape closes overlays; focus is managed on open/close; icon-only buttons have names; 44 px coarse pointer target goal. Map non-interactive alternatives (route list) stay available.
- **Performance:** no layout-shifting toast insertion; overlay transitions respect reduced motion.
- **Binary checks:** tab order logical, visible focus, touch target sizes measured, bottom tabs clear of home indicator, 200% zoom maintains access.

## 4. Prototype / critical interaction definition

The running Vite application now includes a high-fidelity home dashboard (`src/features/home/HomeDashboard.tsx` + `home.css`): three primary destination cards, searchable category grid with 3D flip and direct subcategory actions, accessible drawer with backdrop/Escape/focus trap, touch edge-swipe open, light/dark theme, and responsive mobile tabs. The app opens on the new home view. The back side of category cards is removed from keyboard/accessibility navigation while flipped away (`inert`/`aria-hidden`); explicit “Voir les sous-catégories” is the non-hover fallback. OS dark preference initializes the theme, with the existing manual theme control retained. No Figma source or screenshot assets exist, and no visual snapshot has been captured. Critical prototype flows to verify:

1. Mobile discovery: open sheet → choose category → deny GPS → enter address → choose ambiguous geocode → search → select route card/line/overlap marker → external navigation disclaimer.
2. Provider errors: throttle/offline → submit → visible retry/error, no stale result presented as current; restore network → retry succeeds when provider is configured.
3. Daily: add ambiguous saved address → resolve → run comparison → partial route failure → remove place.
4. Delivery: enter origin/stops → handle ambiguous address → reorder with buttons → calculate supported route → export/open external navigation.
5. Desktop keyboard: complete discovery and select route without pointer; open/close category chooser/menu with keyboard; visible focus at each step.

**Evidence pending:** no browser screenshot/video automation or live device capture is currently configured. Do not call the current source UI a validated prototype across platforms.

## 5. Implementation tickets (developer-ready)

### RSP-01 — Browser visual/regression harness (P0)
- Add Playwright (or approved equivalent) with Chromium, Firefox and WebKit projects; capture screenshots at widths 320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920 and portrait/landscape mobile heights.
- Acceptance: every route loads; `document.documentElement.scrollWidth <= window.innerWidth` except explicitly scoped chip/table/map containers; no page-level horizontal scrollbar; screenshots reviewed and baseline stored; CI fails on unapproved visual differences.
- Include permission grant/deny, network offline/latency, keyboard focus, 200% zoom proxy and reduced-motion emulation. WebKit automation is not a substitute for physical Safari.

### RSP-02 — Shared adaptive work surface (P1)
- Align daily/delivery mobile map/control presentation with discovery, deciding from observed use whether sheet or stacked page is preferred. Keep existing behavior until prototype review.
- Acceptance: no overlapping map controls, nav tabs or safe-area insets; all form actions reachable at 320×568 and landscape 568×320; no gesture-only affordance.

### RSP-03 — Overlay and accessible navigation semantics (P1)
- Add `aria-controls`/accurate `aria-expanded` to sheet/menu/category popover; focus return and Escape dismissal; menu closes after navigation.
- Acceptance: keyboard-only and VoiceOver/TalkBack can open, use and dismiss each overlay; focus never disappears; screen reader announces active tab/route and result updates.

### RSP-04 — Network/permission resilience (P1)
- Standardize loading, timeout, offline, provider error, partial, empty and retry states for geocoding/POI/routing. Preserve user-entered data; use AbortController; prevent stale results appearing after changed query.
- Acceptance: scripted offline/slow/abort scenarios pass; no fake route/POI; errors name the unavailable operation and provide a recovery action.

### RSP-05 — A11y and text scaling audit (P1)
- Audit WCAG 2.2 AA contrast, focus appearance, target size, reflow at 320 CSS px/400% zoom, screen reader labels, Dynamic Type equivalent browser text scaling, reduced motion and RTL layout if translations are added.
- Acceptance: zero critical/serious automated findings; manual keyboard + VoiceOver iOS + TalkBack Android pass; exceptions documented. Automated checks alone do not certify AA.

### RSP-06 — Performance evidence (P1)
- Establish representative mid-tier physical Android and iPhone, cold/warm loads, 4G/slow 3G, CPU throttling. Capture Web Vitals and interaction frame traces.
- Acceptance: mobile p75 LCP <2.5 s, INP <200 ms, CLS <0.1 under defined 4G profile; route selection/scroll target 60 fps; report sample size and provider/map conditions. If external provider dominates, separate app vs provider timings.

## 6. Multi-platform QA matrix

| Environment | Minimum run | Device/browser coverage | Special checks |
|---|---|---|---|
| iOS web | Physical iPhone Safari current + previous supported major; iPad Safari | Portrait/landscape; small and large device; VoiceOver | safe areas, URL bar collapse, permission prompts, virtual keyboard, text zoom, external Maps deep link behavior. |
| Android web | Physical mid-range Android Chrome current; one small screen; tablet if supported | Portrait/landscape; TalkBack | dynamic toolbar, permission denial/reset, keyboard resize, back button, low-memory/reload. |
| Desktop web | Chrome, Firefox, Safari, Edge current | 1280×720 and 1920×1080; keyboard | 200% zoom, 320 CSS px reflow, reduced motion, high contrast where available, menu/focus. |
| Responsive widths | All 10 required widths | Browser automation Chromium/Firefox/WebKit | no horizontal page overflow, clipped controls, overlap, map resize errors. |
| Network/OS states | 4G, slow 3G, offline, request timeout/abort; GPS granted/denied/unavailable | Automation + manual devices | loading, empty, partial/error, retry, stale results and local draft preservation. |
| Native apps | Not applicable in current repository | No iOS/Android native target exists | Separate project/stack and acceptance plan required before native claims. |

## 7. Performance budget and measurement

- **Targets:** LCP <2.5 s, INP <200 ms, CLS <0.1 at mobile p75 on defined 4G profile; user-driven animation/scroll/map interactions target 60 fps (16.7 ms frame budget).
- **Budgets to adopt:** initial compressed JS <=250 KB and CSS <=100 KB, excluding map/provider chunks; defer map rendering until its screen is active; self-hosted fonts use `font-display: swap`; no unbounded POI result rendering. Current build reports about 92 KB gzip JS and 20 KB gzip CSS for its main bundle, but is not a complete transfer/LCP measurement and map chunking/requests must be profiled.
- **Measurements:** Lighthouse/WebPageTest or equivalent with fixed device/network/CPU, at least 5 cold runs per screen; report median and p75, cache state, build SHA, browser version, map/provider enabled state. Real-user Web Vitals only after consent/privacy review and production instrumentation approval.
- **Status:** budgets are targets, not passing metrics. No LCP/INP/CLS or frame-rate evidence captured in this workspace.

## 8. QA checklist and report status

- [x] Vite production build succeeds.
- [x] ESLint succeeds.
- [x] 14 unit tests pass.
- [x] `git diff --check` passes.
- [x] Safe-area/dynamic viewport fallback, reduced-motion and focus styles added.
- [ ] Screenshot matrix across all widths/orientations.
- [ ] Real Safari iOS and Chrome Android device runs.
- [ ] Firefox/Safari/Edge desktop runs.
- [ ] Keyboard + VoiceOver + TalkBack complete journeys.
- [ ] WCAG contrast, target-size and 400% reflow audit.
- [ ] Offline/slow network/provider failure end-to-end runs.
- [ ] LCP/INP/CLS and 60 fps traces on a named mid-range device.

### Final validation statement

The code has responsive hardening and a concrete test/handoff plan; it is **not validated 100%** against the requested acceptance criteria. The principal objective blockers are absent native iOS/Android deliverables, no cross-browser/device test harness or physical device evidence, provider configuration and licensing/availability dependencies, and no measured accessibility/performance audit. These blockers and their impact are recorded above. No arbitrary completion date is supplied because device-lab access, provider approval and any native-scope decision are external dependencies.
