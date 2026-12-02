# RONALD REX C H — Engineering Portfolio

Personal engineering portfolio for **RONALD REX C H** (B.E. Electronics & Communication Engineering undergraduate, expected May 2028, Chennai, Tamil Nadu, India), focused on **Embedded Systems, Cloud Computing, IoT, and Edge AI / TinyML**.

## Architecture & Tech Stack
- **Framework:** Astro (`output: 'static'`) + React 19 (selective client islands)
- **Typography:** Locally hosted `Inter` (`@fontsource-variable/inter`) + `IBM Plex Mono` (`@fontsource/ibm-plex-mono`) — zero third-party font requests
- **Styling:** Tailwind CSS v4 with centralised light-theme tokens in [`src/styles/tokens.css`](src/styles/tokens.css)
- **Motion & 3D:** Lightweight TypeScript WebGL2 telemetry engine ([`src/lib/webglTelemetryEngine.ts`](src/lib/webglTelemetryEngine.ts)) + desktop fine-pointer cursor ([`src/lib/customCursor.ts`](src/lib/customCursor.ts)) with SSR SVG schematic fallback and `prefers-reduced-motion` support
- **Contact & Analytics:** Validated contact pipeline with Cloudflare Web Analytics (`PUBLIC_CF_ANALYTICS_TOKEN`, cookie-less free tier)
- **CI/CD & Hosting:** Private GitHub repository (`RONALD-REX-7/my-portfolio`), GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), Dependabot ([`.github/dependabot.yml`](.github/dependabot.yml)), and Cloudflare Pages previews (`*.pages.dev`, free tier, manual production promotion)
- **Documentation:** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md), and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

## Project Structure
```text
.github/
  dependabot.yml      # Weekly automated npm and GitHub Actions security updates
  workflows/ci.yml    # Typecheck, lint, spellcheck, unit tests, E2E, build & audit CI
docs/
  ARCHITECTURE.md     # Rendering architecture, WebGL2 trade-offs & security headers
  DEPLOYMENT.md       # Controlled production promotion & rollback runbook
  DESIGN_SYSTEM.md    # Light-theme typography, color & layout token specification
src/
  components/         # Hero WebGL2/SVG stage, case-study diagrams, ContactForm, credentials UI
  data/               # Zod-validated profile, 4 case studies, 13 certificates & 2 PDFs
  layouts/            # BaseLayout (navigation, intro curtain, Contact section, Footer, analytics)
  lib/                # WebGL2 engine, custom cursor, reveal observer, validation helpers
  pages/              # Home, About, Projects (+ [slug]), Credentials, sitemap.xml
  styles/             # Centralised design tokens & accessible base CSS
public/
  _headers            # Cloudflare security headers, CSP & cache control rules
  certificates/       # 13 original credential PDFs (view-only modal access; no download controls)
  documents/          # Verified unmodified Resume & CV PDFs (the only downloadable files)
  robots.txt
tests/
  unit/               # Vitest schema, security & SHA-256 PDF integrity tests
  e2e/                # Playwright responsive, contrast, accessibility & download policy E2E
```

## Privacy & Verification Boundaries
- **Verified Evidence Separation:** All project case studies explicitly distinguish hardware bench-tested builds (e.g., LumaGuard on ATmega328P) from firmware prototypes and deterministic software simulations.
- **Controlled Document Policy:** Only `RONALD REX RESUME.pdf` and `RONALD REX CV.pdf` in `public/documents/` expose website download controls; all 13 PDFs in `public/certificates/` remain view-only via the accessible modal inspector (`Open in New Tab`).
- **Metadata Hygiene:** Private phone details and CGPA remain strictly inside the authorized Resume and CV PDFs and are omitted from HTML copy, meta tags, and JSON-LD.

## Local Development Commands
```bash
npm install
cp .env.example .env
npm run dev
```

## Verification & Quality Checks
```bash
npm run check         # Astro & TypeScript check
npm run lint          # ESLint
npm run spell         # CSpell spellcheck
npm run test          # Vitest unit & SHA-256 document integrity tests
npm run build         # Production static build
npm run test:e2e      # Playwright E2E across desktop, laptop, tablet, and mobile viewports
npm audit             # Full dependency vulnerability check
npm audit --omit=dev  # Production dependency audit
```

## Deployment Architecture & Governance
1. **Private GitHub Repository & Protections:** Source is hosted in private repository [`RONALD-REX-7/my-portfolio`](https://github.com/RONALD-REX-7/my-portfolio) (`main` default branch protected by active ruleset `protect-main`, Dependency Graph, Dependabot Alerts, Malware Alerts, and Dependabot Security Updates).
2. **Cloudflare Pages Previews (`*.ronaldrex-portfolio.pages.dev`):** Connected via the Cloudflare Workers & Pages GitHub App scoped solely to `my-portfolio` (`npm run build` -> `dist/client`), with preview deployments enabled on non-production branches (`preview/phase7-launch`), automatic production deployments **disabled** on `main`, and free cookie-less Cloudflare Web Analytics configured via `PUBLIC_CF_ANALYTICS_TOKEN` (see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)).
3. **Contact Delivery (`FormSubmit`):** Contact form progressively submits via HTML `POST` or AJAX JSON to the activated FormSubmit masked alias (`PUBLIC_FORMSUBMIT_TARGET`, defaulting to `ronaldrexch@gmail.com` when unset), protected by `_honey`, duplicate-submission locking, and strict `public/_headers` CSP.
