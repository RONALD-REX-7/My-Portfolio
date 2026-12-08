# RONALD REX C H — Engineering Portfolio

**Live Portfolio:** [https://ronaldrex-portfolio.pages.dev/](https://ronaldrex-portfolio.pages.dev/)

Personal engineering portfolio for **RONALD REX C H** (B.E. Electronics & Communication Engineering undergraduate, expected May 2028, Chennai, Tamil Nadu, India), focused on **Embedded Systems, Cloud Computing, IoT, Cybersecurity, and Edge AI / TinyML**.

---

## Featured Systems & Deep Case Studies

| # | System | Domain | Maturity Stage | Case Study |
| :--- | :--- | :--- | :--- | :--- |
| 01 | **MINE GUARD (SIH26025)** | Mine Subsidence Edge AI & LoRa Telemetry | Prototype / Software | [/projects/sih26025/](https://ronaldrex-portfolio.pages.dev/projects/sih26025/) |
| 02 | **LumaGuard** | Deterministic ATmega328P Optical Safety Monitor | Hardware Bench Tested (Stage 4) | [/projects/lumaguard/](https://ronaldrex-portfolio.pages.dev/projects/lumaguard/) |
| 03 | **QUARTZSENTRY** | 16-Cell Li-Ion Thermal Runaway Early-Warning Engine | Simulation / Prototype | [/projects/quartzsentry/](https://ronaldrex-portfolio.pages.dev/projects/quartzsentry/) |
| 04 | **EmbeddedLab OS** | Virtualized Microcontroller & Bus Lab Platform | Software Tested (169+ Vitest) | [/projects/embeddedlab-os/](https://ronaldrex-portfolio.pages.dev/projects/embeddedlab-os/) |

---

## Architecture & Tech Stack
- **Framework:** Astro (`output: 'static'` + Cloudflare Pages Functions) + React 19 (selective client islands)
- **Typography & Design System:** `Times New Roman` (editorial headings) + `Arial` (body/UI/labels), Light & Dark themes toggled via the animated **Solar Eclipse** theme switch ([`src/components/ThemeToggle.tsx`](src/components/ThemeToggle.tsx))
- **Motion, Cursor & 3D:** Lightweight WebGL2 telemetry sculpture ([`src/lib/webglTelemetryEngine.ts`](src/lib/webglTelemetryEngine.ts)), desktop fine-pointer glacial crystal cursor ([`src/lib/customCursor.ts`](src/lib/customCursor.ts)), session-once varied scroll reveals ([`src/lib/revealObserver.ts`](src/lib/revealObserver.ts)), and distinct per-button motion variants ([`src/lib/buttonMotion.ts`](src/lib/buttonMotion.ts))
- **SEO & Discoverability:** Canonical URLs, `robots.txt`, dynamic `/sitemap.xml` ([`src/pages/sitemap.xml.ts`](src/pages/sitemap.xml.ts)), Schema.org JSON-LD (`Person`, `WebSite`, `ProfilePage`, `CreativeWork`, `BreadcrumbList`), and Open Graph / Twitter Card metadata
- **Contact Delivery:** Cloudflare Pages Function (`functions/api/contact.ts`) with Zod validation, optional Turnstile verification, and Resend email delivery
- **CI/CD & Hosting:** Public GitHub repository ([`RONALD-REX-7/My-Portfolio`](https://github.com/RONALD-REX-7/My-Portfolio)), GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), Dependabot ([`.github/dependabot.yml`](.github/dependabot.yml)), and Cloudflare Pages production hosting at [`ronaldrex-portfolio.pages.dev`](https://ronaldrex-portfolio.pages.dev/)

## Project Structure
```text
.github/
  dependabot.yml      # Weekly automated npm and GitHub Actions security updates
  workflows/ci.yml    # Typecheck, lint, spellcheck, unit tests, E2E, build & audit CI
docs/
  ARCHITECTURE.md     # Rendering architecture, WebGL2 trade-offs & security headers
  DEPLOYMENT.md       # Controlled production promotion & rollback runbook
  DESIGN_SYSTEM.md    # Typography, color & layout token specification
functions/
  api/contact.ts      # Cloudflare Pages Function for Resend contact delivery
src/
  components/         # Hero WebGL2/SVG stage, Solar Eclipse toggle, ContactForm, credentials UI
  data/               # Zod-validated profile, 4 case studies, 13 certificates & 2 PDFs
  layouts/            # BaseLayout (navigation, intro video, Contact section, Footer, SEO JSON-LD)
  lib/                # WebGL2 engine, custom cursor, scroll reveal observer, button motion
  pages/              # Home, About, Projects (+ [slug]), Credentials, sitemap.xml
  styles/             # Centralised design tokens & accessible base CSS
public/
  _headers            # Cloudflare security headers, CSP & cache control rules
  certificates/       # 13 original credential PDFs/images (dynamic viewport-fit modal)
  documents/          # Verified Resume & CV PDFs
  robots.txt          # Googlebot directives & sitemap discovery
tests/
  unit/               # Vitest schema, contact API, SEO & SHA-256 PDF integrity tests
  e2e/                # Playwright responsive, contrast, accessibility & UI E2E
```

## Privacy & Verification Boundaries
- **Verified Evidence Separation:** All project case studies explicitly distinguish hardware bench-tested builds (e.g., LumaGuard on ATmega328P) from firmware prototypes and deterministic software simulations.
- **Controlled Document Policy:** Only `RONALD REX RESUME.pdf` and `RONALD REX CV.pdf` in `public/documents/` expose website download controls; all 13 credentials in `public/certificates/` remain view-only via the dynamic viewport-fit modal inspector.
- **Metadata Hygiene:** Private phone details and CGPA remain strictly inside the authorized Resume and CV PDFs and are omitted from HTML copy, meta tags, and JSON-LD.

## Local Development & Verification Commands
```bash
npm install
cp .env.example .env
npm run dev           # Start local Astro dev server
npm run verify        # Run check, lint, spellcheck, Vitest unit tests & production build
npm run test:e2e      # Playwright E2E across desktop, laptop, tablet, and mobile viewports
```
