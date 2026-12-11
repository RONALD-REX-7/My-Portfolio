<div align="center">

# RONALD REX C H - Engineering Portfolio

**ECE Undergraduate (Class of 2028) | Embedded Systems | Cloud Computing | IoT | Edge AI / TinyML**

<a href="https://ronaldrex-portfolio.pages.dev/">
  <img src="public/og-preview.png" alt="RONALD REX C H Engineering Portfolio Preview" width="760" />
</a>

<br /><br />

<a href="https://ronaldrex-portfolio.pages.dev/">
  <img src="https://img.shields.io/badge/Explore_Live_Portfolio-1746B5?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Explore Live Portfolio" />
</a>
<a href="https://www.linkedin.com/in/ron-rex">
  <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
</a>
<a href="https://builder.aws.com/community/ronaldrex">
  <img src="https://img.shields.io/badge/AWS_Builder_Center-232F3E?style=for-the-badge&logo=amazonaws&logoColor=FF9900" alt="AWS Builder Center" />
</a>
<a href="https://www.credly.com/users/ronaldrex">
  <img src="https://img.shields.io/badge/Credly_Badges-FF6B00?style=for-the-badge&logo=credly&logoColor=white" alt="Credly" />
</a>
<a href="https://github.com/RONALD-REX-7">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
</a>

</div>

---

Personal engineering portfolio for **RONALD REX C H** (B.E. Electronics & Communication Engineering undergraduate, expected May 2028, Chennai, Tamil Nadu, India), focused on **Embedded Systems, Cloud Computing, IoT, and Edge AI / TinyML**.

## Featured Systems & Deep Case Studies

| # | System | Domain | Maturity Stage | Case Study |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **MINE GUARD (SIH26025)** | Mine Subsidence Edge AI & LoRa Telemetry | Prototype / Software | [/projects/sih26025/](https://ronaldrex-portfolio.pages.dev/projects/sih26025/) |
| 2 | **LumaGuard** | Deterministic ATmega328P Optical Safety Monitor | Hardware Bench Tested (Stage 4) | [/projects/lumaguard/](https://ronaldrex-portfolio.pages.dev/projects/lumaguard/) |
| 3 | **QUARTZSENTRY** | 16-Cell Li-Ion Thermal Runaway Early-Warning Engine | Simulation / Prototype | [/projects/quartzsentry/](https://ronaldrex-portfolio.pages.dev/projects/quartzsentry/) |
| 4 | **EmbeddedLab OS** | Virtualized Microcontroller & Bus Lab Platform | Software Tested (169+ Vitest) | [/projects/embeddedlab-os/](https://ronaldrex-portfolio.pages.dev/projects/embeddedlab-os/) |

## Architecture & Tech Stack
- **Framework:** Astro (`output: 'static'` + Cloudflare Pages Functions) + React 19 (selective client islands)
- **Typography & Design System:** `Times New Roman` (editorial headings) + `Arial` (body/UI/labels), Light & Dark themes toggled via the swipable **Solar Eclipse** switch ([`src/components/ThemeToggle.tsx`](src/components/ThemeToggle.tsx)) with a 550ms Radial Eclipse Expand view transition ([`src/lib/themeTransition.ts`](src/lib/themeTransition.ts))
- **Motion, Cursor & 3D:** Interactive **Vortexa Prism** Three.js + GLSL Fresnel 3D sculpture ([`src/lib/signatureSculptureEngine.ts`](src/lib/signatureSculptureEngine.ts)), 0ms custom crystal cursor with water-ripple click ([`src/lib/customCursor.ts`](src/lib/customCursor.ts)), session-once scroll reveals ([`src/lib/revealObserver.ts`](src/lib/revealObserver.ts)), and per-button motion variants ([`src/lib/buttonMotion.ts`](src/lib/buttonMotion.ts))
- **SEO, AEO & Discoverability:** Canonical URLs, `robots.txt`, `llms.txt`, `site.webmanifest`, dynamic `/sitemap.xml` ([`src/pages/sitemap.xml.ts`](src/pages/sitemap.xml.ts)), Schema.org JSON-LD (`Person`, `WebSite`, `WebPage`, `ProfilePage`, `CreativeWork`, `EducationalOccupationalCredential`, `BreadcrumbList`), and Open Graph / Twitter Card metadata
- **Contact & Security:** Cloudflare Pages Function (`functions/api/contact.ts`) with Zod validation, Turnstile verification, Resend email delivery, edge anti-cloning middleware (`functions/_middleware.ts`), and `/.well-known/security.txt`
- **CI/CD & Hosting:** Public GitHub repository ([`RONALD-REX-7/My-Portfolio`](https://github.com/RONALD-REX-7/My-Portfolio)), GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), Dependabot ([`.github/dependabot.yml`](.github/dependabot.yml)), and Cloudflare Pages production hosting at [`ronaldrex-portfolio.pages.dev`](https://ronaldrex-portfolio.pages.dev/)

## Project Structure
```text
.github/
  dependabot.yml      # Weekly automated npm and GitHub Actions security updates
  workflows/ci.yml    # Typecheck, lint, spellcheck, unit tests, E2E, build & audit CI
docs/
  ARCHITECTURE.md     # Rendering architecture, Three.js trade-offs & security headers
  DEPLOYMENT.md       # Controlled production promotion & rollback runbook
  DESIGN_SYSTEM.md    # Typography, color & layout token specification
functions/
  _middleware.ts      # Edge exploit-probe and scraper/cloner protection
  api/contact.ts      # Cloudflare Pages Function for Resend contact delivery
src/
  components/         # 3D Vortexa Prism stage, Solar Eclipse toggle, ContactForm, credentials UI
  data/               # Zod-validated profile, 4 case studies, 13 certificates & 2 PDFs
  layouts/            # BaseLayout (navigation, intro video, Contact section, Footer, SEO JSON-LD)
  lib/                # Three.js sculpture engine, theme transition, custom cursor, scroll reveals
  pages/              # Home, About, Projects (+ [slug]), Credentials, sitemap.xml
  styles/             # Centralised design tokens & accessible base CSS
public/
  .well-known/        # RFC 9116 security.txt
  _headers            # Cloudflare security headers, CSP & cache control rules
  _redirects          # Legacy anchor & sitemap-index redirects
  certificates/       # 13 original credential PDFs/images (dynamic viewport-fit modal)
  documents/          # Verified Resume & CV PDFs
  images/brand/       # Portfolio favicon and reduced-motion fallback emblem
  media/              # Session intro video
  llms.txt            # Machine-readable summary for AI answer engines
  robots.txt          # Search & AI crawler directives + sitemap discovery
  site.webmanifest    # Standard web app manifest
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
