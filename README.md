<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:F4E3F7,50:1746B5,100:D6B44A&height=170&section=header&text=RONALD%20REX%20C%20H&fontSize=42&fontColor=0F1B33&animation=fadeIn&fontAlignY=38&desc=Engineering%20Portfolio%20%7C%20Embedded%20Systems%2C%20Cloud%2C%20IoT%20%26%20Edge%20AI&descAlignY=60&descSize=16" alt="RONALD REX C H Engineering Portfolio Banner" width="100%" />

<a href="https://ronaldrex-portfolio.pages.dev/">
  <img src="https://readme-typing-svg.demolab.com?font=Georgia&weight=700&size=20&duration=2800&pause=900&color=1746B5&center=true&vCenter=true&width=680&lines=Embedded+Systems+%26+Deterministic+Firmware;Cloud+Computing+(4+Active+AWS+Certifications);IoT+Telemetry+%26+Sub-GHz+LoRa+Pipelines;Edge+AI+%26+TinyML+Anomaly+Detection" alt="Focus Areas Typing Animation" />
</a>

<br />

[![Live Portfolio](https://img.shields.io/badge/Live_Portfolio-ronaldrex--portfolio.pages.dev-1746B5?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://ronaldrex-portfolio.pages.dev/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-in%2Fron--rex-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ron-rex)
[![AWS Builder Center](https://img.shields.io/badge/AWS_Builder-ronaldrex-FF9900?style=for-the-badge&logo=amazonaws&logoColor=111111)](https://builder.aws.com/community/ronaldrex)
[![Credly](https://img.shields.io/badge/Credly-4_AWS_Certs-D6B44A?style=for-the-badge&logo=credly&logoColor=111111)](https://www.credly.com/users/ronaldrex)

<br />

<a href="https://ronaldrex-portfolio.pages.dev/">
  <img src="https://ronaldrex-portfolio.pages.dev/og-preview.png" alt="RONALD REX C H Portfolio Preview" width="88%" />
</a>

</div>

---

## About

Personal engineering portfolio for **RONALD REX C H** (B.E. Electronics and Communication Engineering undergraduate, expected May 2028, S.A. Engineering College, Chennai, India), focused on **Embedded Systems, Cloud Computing, IoT, and Edge AI / TinyML**.

---

## 1 - Featured Systems & Deep Case Studies

| # | System | Domain | Maturity Stage | Case Study |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **MINE GUARD (SIH26025)** | Mine Subsidence Edge AI & LoRa Telemetry | Stage 2-3: Firmware & Software Prototype | [/projects/sih26025/](https://ronaldrex-portfolio.pages.dev/projects/sih26025/) |
| 2 | **LumaGuard** | Deterministic ATmega328P Optical Safety Monitor | Stage 4: Hardware Bench Tested | [/projects/lumaguard/](https://ronaldrex-portfolio.pages.dev/projects/lumaguard/) |
| 3 | **QUARTZSENTRY** | 16-Cell Li-Ion Thermal Runaway Early-Warning Engine | Stage 3: Software Tested / Demonstrator | [/projects/quartzsentry/](https://ronaldrex-portfolio.pages.dev/projects/quartzsentry/) |
| 4 | **EmbeddedLab OS** | Virtualized Microcontroller & Bus Lab Platform | Stage 3: Software Tested (169+ Vitest) | [/projects/embeddedlab-os/](https://ronaldrex-portfolio.pages.dev/projects/embeddedlab-os/) |

---

## 2 - Architecture & Tech Stack

<div align="center">
  <img src="https://skillicons.dev/icons?i=astro,react,ts,tailwind,threejs,cloudflare,aws,vitest,githubactions&theme=light" alt="Portfolio Tech Stack" />
</div>

- **Framework:** Astro (`output: 'static'` + Cloudflare Pages Functions) + React 19 (selective client islands)
- **Design System:** `Times New Roman` (editorial headings) + `Arial` (body/UI), Light & Dark themes toggled via the swipable **Solar Eclipse** switch ([`src/components/ThemeToggle.tsx`](src/components/ThemeToggle.tsx)) with 550ms Radial Eclipse View Transitions ([`src/lib/themeTransition.ts`](src/lib/themeTransition.ts))
- **3D & Motion:** Interactive **Vortexa Prism** Three.js + GLSL signature sculpture ([`src/lib/signatureSculptureEngine.ts`](src/lib/signatureSculptureEngine.ts)), 0ms crystal cursor with water-ripple clicks ([`src/lib/customCursor.ts`](src/lib/customCursor.ts)), session-once scroll reveals ([`src/lib/revealObserver.ts`](src/lib/revealObserver.ts)), and per-button motion variants ([`src/lib/buttonMotion.ts`](src/lib/buttonMotion.ts))
- **SEO, AEO/GEO & Standards:** Canonical URLs, `robots.txt`, `llms.txt`, `/sitemap.xml` ([`src/pages/sitemap.xml.ts`](src/pages/sitemap.xml.ts)), Schema.org JSON-LD (`Person`, `WebSite`, `WebPage`, `ProfilePage`, `CreativeWork`, `EducationalOccupationalCredential`, `BreadcrumbList`), `site.webmanifest`, and `.well-known/security.txt`
- **Contact Delivery:** Cloudflare Pages Function (`functions/api/contact.ts`) with Zod validation, Turnstile verification, and Resend email delivery
- **CI/CD & Hosting:** Public GitHub repository ([`RONALD-REX-7/My-Portfolio`](https://github.com/RONALD-REX-7/My-Portfolio)), GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), and Cloudflare Pages production hosting at [`ronaldrex-portfolio.pages.dev`](https://ronaldrex-portfolio.pages.dev/)

---

## 3 - Project Structure

```text
.github/
  dependabot.yml      # Weekly automated npm and GitHub Actions security updates
  workflows/ci.yml    # Typecheck, lint, spellcheck, unit tests, E2E, build & audit CI
docs/
  ARCHITECTURE.md     # Rendering architecture, Three.js trade-offs & security headers
  DEPLOYMENT.md       # Controlled production promotion & rollback runbook
  DESIGN_SYSTEM.md    # Typography, color & layout token specification
functions/
  api/contact.ts      # Cloudflare Pages Function for Resend contact delivery
src/
  components/         # 3D Vortexa Prism stage, Solar Eclipse toggle, ContactForm, credentials UI
  data/               # Zod-validated profile, 4 case studies, 13 certificates & 2 PDFs
  layouts/            # BaseLayout (navigation, intro video, Contact section, Footer, SEO JSON-LD)
  lib/                # Three.js sculpture engine, custom cursor, scroll reveals, button motion, analytics
  pages/              # Home, About, Projects (+ [slug]), Credentials, sitemap.xml
  styles/             # Centralised design tokens & accessible base CSS
public/
  _headers            # Cloudflare security headers, CSP & cache control rules
  certificates/       # 13 original credential PDFs/images (dynamic viewport-fit modal)
  documents/          # Verified Resume & CV PDFs
  images/brand/       # Brand favicon & reduced-motion fallback mark
  media/              # Session intro video
  llms.txt            # Machine-readable summary for AI answer engines
  robots.txt          # Search & AI crawler directives + sitemap discovery
tests/
  unit/               # Vitest schema, contact API, SEO & SHA-256 PDF integrity tests
  e2e/                # Playwright responsive, contrast, accessibility & UI E2E (5 viewports)
```

---

## 4 - Local Development & Verification

```bash
npm install
cp .env.example .env
npm run dev           # Start local Astro dev server
npm run verify        # Run check, lint, spellcheck, Vitest unit tests & production build
npm run test:e2e      # Playwright E2E across desktop, laptop, tablet, and mobile viewports
```

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:D6B44A,50:1746B5,100:F4E3F7&height=90&section=footer" alt="Footer Wave" width="100%" />
</div>
