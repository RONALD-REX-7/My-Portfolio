# Architecture & Operations Guide

## 1. Rendering & Cloudflare Pages Deployment Model (Option B)
- **Framework:** Astro `7.4.13` (`output: 'static'`) with `@astrojs/cloudflare@14.4.9` (`imageService: 'compile'`).
- **Cloudflare Pages Option B Architecture:**
  - `npm run build` outputs complete pre-rendered static HTML, fonts, CSS, JS, certificates, and documents inside **`dist/client/`** alongside `_headers`, `robots.txt`, and `sitemap.xml`.
  - Cloudflare Pages serves **`dist/client`** as pure static assets on free `*.pages.dev` preview/production URLs with zero KV/Worker compute overhead, while [`src/pages/api/contact.ts`](../src/pages/api/contact.ts) and unit tests remain preserved intact in VCS.
- **Session KV Note:** `@astrojs/cloudflare@14.x` builds `dist/server/` with a `SESSION` KV binding declaration during local build, unused by the pure static `dist/client` Pages output.

## 2. Dependency & Performance Architecture
- **Core Stack:** `astro`, `@astrojs/cloudflare`, `@astrojs/react`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/vite`, `@fontsource-variable/inter`, `@fontsource/ibm-plex-mono`, `zod`, `lucide-react`, `motion`, `resend`.
- **3D Engine Trade-Off (Phase 5):** During Phase 4, the single `EngineeringLatticeCanvas` bundle built from `three` measured **517.5 KB** (`> 500 KB` Vite warning), `@react-three/fiber` sat unused, and wrapping Hero WebGL inside React `<ScrollParallax client:visible>` delayed mobile throttled LCP to **3.8 s**. Phase 5 removes unused `@react-three/fiber` and replaces the monolithic `three` renderer with a zero-dependency ~14 KB TypeScript WebGL2 telemetry shader engine (`src/lib/webglTelemetryEngine.ts`), reducing 3D client payload by ~97%, eliminating Vite chunk warnings, and keeping the SSR SVG schematic instant for initial paint (`LCP <= 2.5 s`).
- **Progressive Enhancement Islands:** Scroll reveals, intro gating, header waypoints, and fine-pointer cursor run via lightweight scoped DOM controllers so SSR HTML remains visible and keyboard-navigable even with JavaScript disabled.

## 3. Security & Contact Pipeline
- **Headers & CSP (`public/_headers`):** Strict `Content-Security-Policy` (`font-src 'self'`, `form-action 'self' https://formsubmit.co`, `connect-src 'self' https://formsubmit.co https://challenges.cloudflare.com https://cloudflareinsights.com`, `frame-src 'self' https://challenges.cloudflare.com`, `frame-ancestors 'self'`, `object-src 'self'`), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `HSTS`.
- **Contact (`src/components/ContactForm.tsx` + dormant `src/pages/api/contact.ts`):** Progressive HTML `POST` + AJAX JSON dispatch to FormSubmit (`_honey` honeypot, duplicate-submission lock, required-field validation, and clear privacy notice), while keeping the Option B `/api/contact` Worker endpoint preserved in VCS.

## 4. Verification Commands
- `npm run verify`: `astro check` + `eslint .` + `cspell` + `vitest run` + `astro build`.
- `npm run test:e2e`: Playwright across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`, and `375×812`.
- `npm audit --omit=dev`: verifies zero production dependency vulnerabilities.
