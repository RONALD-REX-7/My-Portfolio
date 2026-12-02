# Design System Foundation (Phase 5 — Technical Editorial × Immersive Creative Technology)

All design tokens live in [`src/styles/tokens.css`](../src/styles/tokens.css). Components consume CSS custom properties so typography, surface hierarchy, and motion stay consistent across all routes.

## 1. Colour System (Light Theme Only — Alabaster, Drafting Slate, Navy, Cobalt & Oxidised Copper)

| Role | Proportion | Tokens | Hex |
| :--- | :---: | :--- | :--- |
| Canvas & Architectural Surfaces | ~62% | `--bg-canvas`, `--bg-surface`, `--bg-surface-elevated` | `#F7F7F4`, `#ECEEF2`, `#FDFDFB` |
| Ink, Drafting Rules & Deep Contrast | ~28% | `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--navy-surface` | `#0F172A`, `#334155`, `#475569`, `#0F1B33` |
| Blueprint Technical Accent | ~6% | `--ice-surface`, `--ice-border`, `--blue-accent`, `--blue-accent-hover` | `#E4EEF8`, `#9EBCE0`, `#1E4E8C`, `#163A6B` |
| Warm Calibration Highlight | ~4% | `--copper-accent`, `--copper-soft`, `--copper-ink`, `--copper-on-navy` | `#B25D3D`, `#F6EAE4`, `#7C321A`, `#E8A88C` |

Semantic status pairs (`--status-verified-*`, `--status-simulated-*`, `--status-error-*`) satisfy WCAG 2.2 AA (`>= 4.5:1`).

## 2. Typography System (Self-Hosted Locally)
- **Primary Display & Body Face:** `Inter Variable` (`@fontsource-variable/inter`) — headings use tight negative tracking (`--tracking-display: -0.035em` on hero H1, `--tracking-tight: -0.025em` on sections) and `tabular-nums` for metric columns.
- **Technical Monospace Face:** `IBM Plex Mono` (`@fontsource/ibm-plex-mono`, weights `400`, `500`, `600`) — strictly scoped to measured metrics, bus specifications, credential IDs, and schematic tags.
- **Type Scale:** `--text-xs` (`12px`) up to `--text-display` (`clamp(2.5rem, 5vw, 4.25rem)`).

## 3. Spatial Grid, Surface Discipline & Browser Chrome
- **De-Boxed Architectural Hierarchy:** Alternating `--bg-canvas` and `--bg-surface` bands separated by `1px` `--border-subtle` hairline dividers and index rails rather than nested card containers.
- **Browser Surfaces:** `::selection` tinted to `--ice-surface` / `--ink-primary`, `caret-color` pinned to `--blue-accent`, balanced underline offsets, and minimalist hairline scrollbars.

## 4. Motion, Intro, Cursor & 3D Rules
- **Motion Curves:** Immediate feedback `150ms`, state transitions `280ms`, authored entrances `520ms–680ms` with exponential ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Safe Hover Physics:** Hovered wrapper bounds stay anchored while inner children subtly shift (`-2px`) to eliminate pointer-edge flicker.
- **First-Visit Intro:** Session-scoped non-blocking registration curtain (`sessionStorage`), skipped on internal navigation and `prefers-reduced-motion: reduce`.
- **Custom Pointer & Magnetic Pull:** Active strictly on desktop `@media (hover: hover) and (pointer: fine)` with `prefers-reduced-motion: no-preference`.
- **Signature 3D Telemetry Core:** Deferred custom WebGL2 optical telemetry sculpture (`>= 768px` and `prefers-reduced-motion: no-preference`), paired with an instant SSR SVG schematic fallback.
