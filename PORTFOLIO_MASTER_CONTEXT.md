# PORTFOLIO_MASTER_CONTEXT.md

Canonical project continuity reference for `E:\PORTFOLIO` (`RONALD-REX-7/my-portfolio`).
All future development and review sessions must inspect this document before modifying source files, routes, credentials, certificates, or deployment settings. Never store secrets, passwords, API keys, tokens, or private credentials in this file.

---

## 1. Professional Positioning

- **Name:** RONALD REX C H
- **Education:** B.E. Electronics and Communication Engineering (ECE), S.A. Engineering College (Autonomous), Chennai - Expected graduation May 2028.
- **Career Direction:**
  1. Embedded Systems
  2. Cloud Computing
  3. Internet of Things (IoT)
  4. Edge AI / TinyML
- **Tone & Evidence Discipline:** Undergraduate developing toward connected embedded/cloud/edge systems. Keep strict engineering honesty between physical breadboard prototypes (`Stage 4`), deterministic software builds/simulations (`Stage 2-3`), and planned features (`Stage 1`). Never inflate prototype claims into production systems.

---

## 2. Explicit Scope Exclusions

Do NOT introduce any of the following specializations or site sections:
- Leadership section
- General Blog or Insights section
- Cybersecurity specialization
- PCB Design and Hardware Development specialization
- Robotics and Automation specialization
- CAD and 3D Modelling specialization (mention SOLIDWORKS strictly in the verified TANCAM Internship factual record)
- Paid hosting, database servers, paid analytics, or heavy 3D frameworks (`three`, `gsap`, `lenis`, etc.) unless explicitly approved

---

## 3. Approved Brand, Typography & Colour System

### Fonts
- Primary UI & Editorial Headings: `Inter Variable` (`@fontsource-variable/inter`)
- Technical Spec & Verification Labels: `IBM Plex Mono` (`@fontsource/ibm-plex-mono`)
- Enforce readable UI label floors (`>= 12px` functional text; reserve sub-12px only for non-interactive fine print).
- **ASCII Hyphen Rule:** Use ordinary ASCII hyphen `-` (never typographic em-dashes or en-dashes) in website UI copy, headings, labels, and metadata. Keep original PDF documents byte-for-byte unmodified.

### Exact Colour Palette (`src/styles/tokens.css`)
- **Canvas:** `#F7F7F4`
- **Surfaces:** `#ECEEF2`, `#FDFDFB`, `#FFFFFF`
- **Text:** `#0F172A`, `#334155`, `#475569`
- **Navy:** `#0F1B33`, `#1A2B4C`
- **Blueprint & Ice:** `#E4EEF8`, `#9EBCE0`, `#1E4E8C`, `#163A6B`
- **Copper:** `#B25D3D`, `#F6EAE4`, `#7C321A`, `#E8A88C`
- **Borders:** `#DCE0E6`, `#7B8696`
- Semantic status tokens (`--status-bench-*`, `--status-software-*`, `--status-planned-*`, `--status-error-*`) must remain accessible (`>= 4.5:1` body contrast).

---

## 4. Technology & Hosting Architecture

- **Framework:** Astro v7 (`output: 'static'`) + React 19 islands + Tailwind CSS 4 (`@tailwindcss/vite`) + TypeScript 5 (`~5.9.3`)
- **Adapter:** `@astrojs/cloudflare` (`dist/client` static output)
- **Icons & Motion:** `lucide-react`, `motion`, native CSS, custom WebGL2 engine (no Three.js)
- **Hosting:** Cloudflare Pages (strictly `$0` Free Tier)
- **Canonical Production Origin:** `https://ronaldrex-portfolio.pages.dev` (custom domain deferred; NEVER canonicalize preview URLs)
- **Contact Pipeline:** Progressive HTML POST + AJAX FormSubmit masked endpoint (`https://formsubmit.co/99cf63248af830fb03a917997d03a47f`), honeypot protection, visible privacy notice, existing CSP compatibility in `public/_headers`
- **Analytics:** Cookie-less Cloudflare Web Analytics injected only when `PUBLIC_CF_ANALYTICS_TOKEN` is defined
- **External Profiles (`src/data/profile.ts`):**
  - GitHub: `https://github.com/RONALD-REX-7`
  - LinkedIn: `https://www.linkedin.com/in/ron-rex`
  - Credly: `https://www.credly.com/users/ronaldrex`
  - AWS Builder Center: `https://builder.aws.com/community/ronaldrex`
  - Email: `mailto:ronaldrexch@gmail.com`

---

## 5. Completed Phases Summary (Phases 1 - 7)

- **Phases 1 - 4:** Established Editorial Tech aesthetic, 4 verified project case studies, About & Technical Capabilities matrix, Education & TANCAM internship, and all 13 verified credentials mapped under `public/certificates/**` with an accessible modal PDF reader.
- **Phases 5 - 6:** Added once-per-session intro, custom cursor, hero WebGL2 visual, sticky case-study waypoints, `RONALD REX RESUME.pdf` and `RONALD REX CV.pdf` integration under `public/documents/`, and dev security remediations.
- **Phase 7 (`preview/phase7-launch`):** Configured private GitHub repo (`RONALD-REX-7/my-portfolio`), GitHub Actions CI (`ci.yml`), masked FormSubmit endpoint, Cloudflare Web Analytics, and Cloudflare Pages preview (`https://preview-phase7-launch.ronaldrex-portfolio.pages.dev`).

---

## 6. Project Inventory & Factual Maturity Boundaries (`src/data/projects.ts`)

1. **MINE GUARD (SIH26025)** (`/projects/sih26025/`): `Stage 2-3: Firmware Implemented & Software Prototype`. ESP32-S3 + FreeRTOS firmware compiles cleanly (6.4% RAM, 9.9% Flash), 42/42 software Vitest pass, live Next.js web demonstrator (`https://mineguard-sih26025.vercel.app/`), projected BOM `INR 4,850`. Physical colliery deployment/raw bench sensor integration is incomplete.
2. **LumaGuard** (`/projects/lumaguard/`): `Stage 4: Hardware Bench Tested`. 3-member Anna University ECE mini project on physical 830-pt breadboard (`ATmega328P`, HC-SR04, IR flame sensor, SSD1306 I2C OLED, EEPROM `0xF17E`, 9/9 bench scenarios `IT-01..IT-09` observed passing; 729B RAM / 21,660B Flash). Photo asset: `public/images/projects/lumaguard-breadboard-bench.jpg`.
3. **QUARTZSENTRY** (`/projects/quartzsentry/`): `Stage 3: Software Tested`. Deterministic browser EV Li-ion EIS physics simulator & telemetry UI (`https://quartzsentry-prototype.vercel.app`). Simulation tool, not certified battery hardware.
4. **EmbeddedLab OS** (`/projects/embeddedlab-os/`): `Stage 3: Software Tested`. Browser MCU pinout, ADC, and PWM workbench laboratory (`https://embeddedlab-os.vercel.app/`). Three verified UI screenshots under `public/images/projects/embeddedlab-*.png`.

---

## 7. Certificates, Documents & Policy Classification

### Professional Documents (`public/documents/`) - Dual Action (`View Online` + `Download`)
1. `RONALD REX RESUME.pdf` (displayed first) - `View Online` in accessible viewer modal + `Download` (`<a download>`)
2. `RONALD REX CV.pdf` - `View Online` in accessible viewer modal + `Download` (`<a download>`)

### Verified Certificates (`public/certificates/`) - Strictly View-Only (`View Certificate` + external verify; NO download actions)
1. **AWS Global Certifications (4)** (`public/certificates/aws/global/`):
   - AWS Certified Solutions Architect - Associate
   - AWS Certified Developer - Associate
   - AWS Certified Cloud Practitioner
   - AWS Certified AI Practitioner
2. **NPTEL Elite Credentials (2)** (`public/certificates/nptel/`):
   - NPTEL Cloud Computing (`85%`, `Elite + Silver`, `NOC-P0SH-9DV4-1R8KS`)
   - NPTEL Introduction to Machine Learning (`62%`, `Elite`, `NPTEL25CS91S45390647510785692`)
3. **TANCAM Industrial Internship (1)** (`public/certificates/internship/`):
   - `111924EC01135 RONALD REX C H TANCAM Internship.pdf` (`25 May 2026 - 25 June 2026`, `Internship Programme - Solidworks Design & Implementation`)
4. **Recognitions & Additional Coursework (6)** (ordered inside the upgraded wide CSS 3D cylindrical showcase):
   1. BIS World Standards Day 2026 - Second Place / Runner-up (`public/certificates/recognitions/RONALD REX C H - BIS RUNNER.pdf`)
   2. AI Jailbreak - First Prize / Winner (`public/certificates/recognitions/Winner - AI JailBreak.pdf`)
   3. AWS Badge Collection - Eight Digital Badges (`public/certificates/aws/badges/AWS - Badges.pdf`)
   4. AAKRUTI Innovation Competition 2026 (`public/certificates/recognitions/RONALD REX - AAKRUTI 2026.pdf`)
   5. Pearson MePro Level 10 Expert (`public/certificates/additional-credentials/Pearson MePro Level 10 Expert.pdf`)
   6. C - Programming Course (Hands-On) (`public/certificates/additional-credentials/C Programming Course (Hands-On).pdf`)

---

## 8. Phase 8 Redesign Architecture & Approved Decisions

- **Branch:** `phase8/experience-redesign` (branched from `preview/phase7-launch`)
- **Single-Page Restructuring:** Continuous homepage `/` with sticky anchor navigation (`#home`, `#about`, `#capabilities`, `#projects`, `#education`, `#credentials`, `#contact`) and Scroll-Spy highlighting.
- **Legacy Route Continuity:** Dual Cloudflare `public/_redirects` (301 edge redirects) PLUS lightweight Astro static fallback redirect pages for `/about/`, `/projects/`, and `/credentials/` -> `/#about`, `/#projects`, `/#credentials`.
- **Preserved Deep-Dive Case Studies:** `/projects/sih26025/`, `/projects/lumaguard/`, `/projects/quartzsentry/`, `/projects/embeddedlab-os/`.
- **Signature 3D Brand Object:** One sculptural faceted WebGL2 crystal-glass `RR` monogram in `#home` hero (`>= 768px`) with precision SVG fallback (`< 768px` / reduced-motion). Replaces generic octahedral node sphere (`HeroTelemetryVisual.astro`) and avoids duplicate 3D canvases elsewhere.
- **Crystal Arrow Cursor:** Classic pointer arrow silhouette in translucent crystal-blue / sapphire / cobalt with luminous edge highlight and subtle 5-node light trail when moving; fine-pointer desktop only (`>= 1024px`), hidden over inputs/dialogs/iframes and disabled on reduced motion.
- **Signature Intro:** 1.6s once-per-session opening (`rr_intro_seen`), `RR` geometric reveal + `RONALD REX C H` typography, `Skip` button, automatically bypassed on reloads, reduced motion, deep URL hashes (`/#about`, etc.), and `/projects/*` routes.
- **User Override on Recognitions Carousel (`Stage 0/1 Decision A3`):** **Keep the CSS 3D cylindrical carousel (`#recognitions-carousel`)** and upgrade it into a wide, cinematic, high-visibility 3D cylinder displaying real first-page PDF preview artwork (`public/images/certificates/*.webp`) alongside clear titles, descriptions, index strip, and `View Certificate` actions.
- **Rejected Stage 0 Visual Defects Corrected in Phase 8:**
  - Removed two-axis `.bg-eng-grid` CSS background pattern flagged by `impeccable detect`
  - Removed redundant uppercase eyebrow kickers above section headings (`kicker-above-heading`)
  - Raised functional metadata/UI caption floor to `>= 12px` (`undersized-ui-text` / `tiny-text`)
  - Replaced missing certificate artwork (`certPreviewImgs: 0`) with authentic static `.webp` PDF previews across all 13 credentials in Stage 4

---

## 9. Relevant Repository Paths

- Site Config & Headers: `astro.config.mjs`, `public/_headers`, `public/_redirects`, `public/robots.txt`, `src/pages/sitemap.xml.ts`
- Styles & Tokens: `src/styles/tokens.css`, `src/styles/global.css`
- Structured Data & Copy: `src/data/profile.ts`, `src/data/projects.ts`, `src/data/credentials.ts`, `src/data/contact.ts`
- Layout, Hero, Cursor, Intro: `src/layouts/BaseLayout.astro`, `src/components/SignatureIntro.astro`, `src/lib/customCursor.ts`, `src/components/HeroMonogramVisual.astro`, `src/lib/webglMonogramEngine.ts`
- Sections & Credentials: `src/pages/index.astro`, `src/components/credentials/*`, `src/components/ContactSection.astro`, `src/components/ContactForm.tsx`
- Case Study Routes & Redirects: `src/pages/projects/[slug].astro`, `src/pages/about.astro`, `src/pages/projects/index.astro`, `src/pages/credentials.astro`
- Tests: `tests/unit/*.test.ts`, `tests/e2e/*.spec.ts`

---

## 10. Current Phase 8 Stage Log & Outstanding Items

- **Stage 0 & Stage 1:** Completed and approved (`2026-12-02`) on `preview/phase7-launch` -> branched to `phase8/experience-redesign`.
- **Stage 2 (Completed):** Canonical origin updated to `https://ronaldrex-portfolio.pages.dev` (`astro.config.mjs`, `sitemap.xml.ts`, `robots.txt`, `BaseLayout.astro`); `AWS Builder Center` activated (`https://builder.aws.com/community/ronaldrex`); ASCII hyphen `-` cleanup completed across data, titles, copy, and components; continuous 7-section single-page `/` built with sticky scroll-spy nav + dual `_redirects` + Astro fallback redirect pages (`/about/`, `/projects/`, `/credentials/`) + preserved `/projects/{slug}/` routes.
- **Stage 3 (Completed):** Replaced boxed wireframe sphere with sculptural faceted WebGL2 3D crystal-glass `RR` monogram + SVG fallback (`HeroTelemetryVisual.astro`, `webglMonogramEngine.ts` at `6.7 KB` uncompressed), implemented faceted crystal-blue SVG pointer arrow cursor with 5-node motion trail (`customCursor.ts`), and upgraded `SignatureIntro.astro` to 1.55s-1.65s with `RR` emblem, `Skip Intro`, and auto-bypass on hashes/`/projects/*`/reloads/reduced-motion.
- **Stage 4 (Completed):** Extracted border-clean first-page `.webp` renders (`23 KB - 181 KB`) from all 13 unmodified PDFs under `public/images/certificates/`, keeping source PDFs untouched. Wired authentic previews across AWS Global Window (4), NPTEL Diagonal (2), TANCAM Feature (1 replacing icon placeholder), and the preserved wide CSS 3D Cylindrical Showcase (6 wide horizontal cards + 6 simultaneously visible preview thumbnails below; zero certificate download links). Added `View Online` alongside `Download` for both `Resume` and `Curriculum Vitae`.
- **Stage 5 & Stage 6 (Completed & Verified):** Ran `impeccable detect --json src` (`[]`, exit 0), polished case-study line lengths (`max-w-[68ch]`), typography floor (`>= 12px` functional UI text), and `text-wrap: pretty`, fixed Astro entity escaping in `<SectionHeading>` props, fixed mobile `CarouselItem` `min-w-0` wrapping, and updated & verified the full automated test suite:
  - `npm run verify`: passed (`astro check` 59 files `0 errors`, ESLint `0 errors`, CSpell `51/51` clean, Vitest `13/13` passing including 13 `.webp` preview disk checks, production Astro Cloudflare build clean with 6 valid `_redirects` and 3 header rules).
  - `npm audit --omit=dev` & `npm audit --audit-level=high`: `found 0 vulnerabilities`.
  - `npx playwright test`: `PASS (206) FAIL (0) skipped (29)` across `1440x900`, `1024x768`, `768x1024`, `390x844`, and `375x812` viewports (including `tests/e2e/phase8-redesign.spec.ts` covering single-page order, redirects, 13 `.webp` naturalWidth > 0, crystal arrow cursor, intro Skip/bypass, and AWS Builder Center).
- **Stage 7 (Completed on Preview Branch):**
  - Committed and pushed cleanly to `origin/phase8/experience-redesign` (`74ce0a4`, `d8f65fa`, zero co-author lines).
  - Updated `.github/workflows/ci.yml` to include `phase8/**`.
  - Verified live Cloudflare Pages branch preview (`https://phase8-experience-redesign.ronaldrex-portfolio.pages.dev/`): HTTP `200`, security headers (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `CSP`, `HSTS`) active, edge `301` redirect `/about` -> `/#about`, canonical `https://ronaldrex-portfolio.pages.dev/`, FormSubmit target `99cf63248af830fb03a917997d03a47f`, Analytics beacon injected, AWS Builder Center link active, WebGL2 `RR` canvas (`1` canvas on desktop, SVG fallback on `390x844` mobile), crystal-blue arrow SVG cursor active, `19/19` certificate `.webp` images loaded cleanly (`0` broken, all `13` unique `.webp` assets HTTP `200`), and `0px` horizontal overflow on desktop & mobile.
  - Verified `https://ronaldrex-portfolio.pages.dev/` production remains completely untouched awaiting explicit owner release approval.
- **Stage 8 Production UI/UX/SEO Defect Remediation (Local Verified on `phase8/experience-redesign`):**
  - Created `src/components/ui/InlineCodeText.astro` and wired semantic `<code>` rendering across `index.astro` capabilities matrix and all 4 case studies (`src/pages/projects/[slug].astro`), eliminating all visible markdown backticks.
  - Updated PDF `/Title` metadata losslessly (`pypdf`, identical page counts) across both root & `public/documents/` Resume (`Ronald Rex C H - Resume`, `123233` bytes, `sha256: CE83E8...582`) and CV (`Ronald Rex C H - Curriculum Vitae`, `220039` bytes, `sha256: 869EC3...990`) PDFs and synced `src/data/profile.ts` (`tests/unit/data-and-contact.test.ts` verified). Updated `CertificatePdfViewerModal.tsx` to adapt modal header (`Resume Document Viewer` / `Curriculum Vitae Document Viewer` / `Certificate Document Viewer`) and close `aria-label` via `data-doc-type`.
  - Fixed `SignatureIntro.astro` Skip button positioning (`bottom-6 right-6`) and fadeout pointer-blocking so double/rapid clicks never trigger header `#contact`; fixed `BaseLayout.astro` scrollspy (`DOMContentLoaded` + `onHomePage` pathname check covering `home`, `about`, `projects`, `credentials`, `contact`).
  - Widened Stage 4 SVG container (`x="654" width="172"`, centered pill `width="152"`) in `ProjectArchitectureDiagram.astro` so `Simulated Telemetry Demo` fits unclipped; aligned both NPTEL cards (`NPTEL_CREDENTIALS`) into a balanced two-column light-surface grid (`md:grid-cols-2`); increased 3D carousel stage height (`h-[516px] sm:h-[420px]`) and card `top-4` clearance + `data-paused` / `Paused (Hover)` state.
  - Captured and inspected live `1280x720` WebP demonstrator previews (`public/images/projects/mineguard-dashboard.webp`, `quartzsentry-dashboard.webp`) wired into `src/data/projects.ts` with `"Simulated"` captions; created `src/pages/404.astro` (`noindex, nofollow` + route waypoints) and updated `src/pages/api/contact.ts` domain reference to `ronaldrex-portfolio.pages.dev`.
  - **Verification Gate (`2026-12-04`):** `npm run verify` (`61` files `0` errors, ESLint clean, CSpell `53` files `0` issues, Vitest `13/13` passed, `astro build` complete with `/404.html`), `tests/e2e/phase8-redesign.spec.ts` `60/60` passed across all 5 viewports, regression E2E specs (`phase1`, `phase4`–`phase7`, `portfolio`) `186` passed / `0` failed (`29` viewport-gated skips), plus 7 visual QA screenshots inspected via `read_file`. Paused cleanly on local branch awaiting explicit user authorization before committing/pushing/merging (`A3`).
  - **Outstanding / Known Polish Items:** (1) On `1440x900` inside `CarouselItem.tsx`, the active 3D slide's `Verified Recognition` + `01 / 06` header row slightly squeezes `01 / 06` off the right padding of the `7/12` column when wide text wraps (`CarouselControls` below still displays `01/06` clearly); (2) Awaiting explicit user inspection of the Cloudflare preview URL and separate approval before merging to `main` / promoting production.
