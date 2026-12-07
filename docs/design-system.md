# LocaSimple design system — current implementation

## Product principles

1. Map is the primary working surface; destinations and route lists share stable IDs.
2. Separate product actions from uncertain provider data. A demonstration is clearly labelled and never represented as a completed search.
3. Reveal advanced controls progressively, preserve touch-friendly spacing, and keep unit/theme choices explicit.
4. Never use only color to distinguish routes: numbers, names, result rows and legend labels accompany route colors.
5. Address data and external navigation carry context and caution; no claim that an external app follows LocaSimple's exact geometry.

## Tokens and typography

Semantic CSS variables are declared at `.app`: `--bg`, `--surface`, `--panel`, `--text`, `--muted`, `--soft`, `--border`, `--blue`, and `--shadow`. Light mode follows a cool neutral background and white panels; night mode switches semantic surfaces while preserving route palette identity. Inter and Work Sans are self-hosted from package assets. Route colors are intentionally independent of status/error colors.

Primary action: `#1D4ED8`; success `#15803D`; warning `#B45309`; error `#B91C1C`. This implementation has not been audited for WCAG 2.2 AA; verify text, states, focus and map controls with a contrast/accessibility audit before making a compliance claim.

## Responsive patterns

- Desktop: compact global navigation, 410–425 px discovery panel and map occupying remaining width.
- Mobile discovery: map canvas behind a bottom sheet with three explicit accessible height states (peek, summary, full); route results and settings scroll inside the sheet. The sheet has a keyboard-operable toggle in addition to touch scrolling. The map attribution is moved to an uncovered top area, and the route legend is represented in the result sheet to avoid obstruction.
- Lifestyle and delivery: map-first ordering with a scrollable work panel below it at narrow widths; these workspaces are not yet implemented as draggable bottom sheets.
- Breakpoints, dynamic viewport height and reduced-motion handling are in `src/styles.css` and feature CSS.

## Components and states

Implemented primitives are currently feature-scoped (buttons, fields, category chooser, chips, route cards, legend, MapLibre map, status selectors, local draft alerts). Loading, empty, error and partial states exist in the address/tour comparisons. A dedicated Storybook/gallery, full focus-state audit, touch-target audit and visual regression tests are outstanding.

## Home dashboard and page-level implementation (2026-12-07)

### Home dashboard

`src/features/home/HomeDashboard.tsx` + `home.css` is the entry point. Desktop category grid uses four columns above 1000 px, three in the tablet range, and two on narrow mobile (one column only when a future content variant explicitly requires it); primary actions are three equal cards at desktop and stacked at <=700 px. At <=370 px, internal text and padding tighten without shrinking critical action affordances. The drawer is <=360 px, blurred, has a backdrop, Escape handling, focus trap/return and button-triggered opening; a left-edge swipe is an additional convenience, never the only path. Category flips are 460 ms, click/tap controlled, keyboard button accessible, with explicit subcategory links; front/back inactive faces are inert and hidden from assistive technology. Reduced motion removes the flip/entry transitions.

### Shared workspace refinements

Discovery, lifestyle and delivery now share larger panel radii (20–22 px), more legible field/card type, consistent 46–52 px primary controls, and mobile spacing with safe-area padding. Discovery remains map + sheet; lifestyle/delivery remain map-first stacked layouts on mobile and two-column desktop layouts. Their interaction models intentionally differ until device/usability evidence supports a shared draggable sheet.

### Theme and type

Home uses a system UI stack fallback and brand Work Sans/Inter assets where already configured. Theme initializes from `prefers-color-scheme`; manual toggle remains available. This is not full Dynamic Type support on native OS; browser zoom and text scaling need manual QA. Dark theme is implemented, but per-control contrast and forced-colors behavior still need audit.

### Current limits

This is a React web interface, not a native iOS/Android component library. No Figma file, screenshot baseline, Storybook, device captures or automated browser visual checks exist. Category rows show the current French catalog subset in the home grid; full catalog remains accessible through the discovery flow. Do not claim WCAG AA or cross-device validation until the documented QA is run.
