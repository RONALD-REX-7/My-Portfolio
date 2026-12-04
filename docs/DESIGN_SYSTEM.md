# Design System Foundation (V2 — Lavender, Pearl & Royal Blue)

All design tokens live in [`src/styles/tokens.css`](../src/styles/tokens.css). Components consume CSS custom properties so typography, surface hierarchy, and motion stay consistent across all routes.

## 1. Colour System (Light Theme Only — Lavender, Pearl, Black, Royal Blue & Metallic Accents)

| Role | Proportion | Tokens | Hex |
| :--- | :---: | :--- | :--- |
| Canvas & Architectural Surfaces | — | `--bg-canvas`, `--bg-lavender-light`, `--bg-surface`, `--bg-surface-elevated` | `#E4D8F2`, `#DFC5FE`, `#F9F7FC`, `#FFFFFF` |
| Ink & Royal Blue Identity | — | `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--navy-surface` | `#000000`, `#1F2430`, `#4A5060`, `#1746B5` |
| Opalescent & Metallic Accents | — | `--opalescent`, `--gold`, `--silver`, `--rose-gold` | `#E9E6F7`, `#D6B44A`, `#C7CDD6`, `#D99AA8` |

Semantic status pairs (`--status-verified-*`, `--status-simulated-*`, `--status-error-*`) satisfy WCAG 2.2 AA (`>= 4.5:1`).

## 2. Typography System
- **Display & Editorial Face:** `Times New Roman`, with `Times` and `Georgia` fallbacks for headings and editorial emphasis.
- **Body, UI & Metadata Face:** `Arial`, with `Helvetica` fallbacks, including monospace utility elements.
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
