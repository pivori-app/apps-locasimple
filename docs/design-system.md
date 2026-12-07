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
