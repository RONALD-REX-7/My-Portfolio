# Controlled Production Deployment, Edge Resilience & Rollback Guide

This runbook documents the free-tier Cloudflare Pages & Workers architecture for `ronaldrex-portfolio.pages.dev`, including global Anycast load distribution, edge security headers, `/api/contact` rate limiting, and controlled releases.

## 1. Branch & Deployment Governance
- **Repository**: GitHub repository (`RONALD-REX-7/my-portfolio`), protected default branch `main`.
- **Active Development Branch**: `corrections-and-enhancements` (merged via PR after green CI).
- **Cloudflare Pages Project**: `ronaldrex-portfolio` (`https://ronaldrex-portfolio.pages.dev`, Build output directory: `dist/client`, with native Cloudflare Pages Functions at `functions/api/contact.ts` and `functions/_middleware.ts`).
- **Required Runtime Secrets (Cloudflare Dashboard -> Workers & Pages -> ronaldrex-portfolio -> Settings -> Variables and Secrets -> Production)**:
  - `RESEND_API_KEY`: Production Resend API key from https://resend.com/api-keys for `POST /api/contact`.
  - `PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`: Optional Cloudflare Turnstile anti-bot keys (form still validates with Zod, honeypot, same-origin checks, and IP rate limiting when omitted).

## 2. Cloudflare Free-Tier Load Balancing, Anti-Cloning & Rate Limiting
- **Global Anycast Load Distribution**: All static HTML/CSS/JS/Media assets (`/_astro/*`, `/custom/*`, `/images/*`, `/certificates/*`) are distributed across Cloudflare's global Anycast edge network automatically at zero additional cost, absorbing traffic spikes without origin bottlenecks.
- **Origin & Edge Middleware (`functions/_middleware.ts` + `src/middleware.ts` + `public/_headers`)**:
  - Enforces strict `X-Frame-Options: SAMEORIGIN`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Strict-Transport-Security`, and strict CSP (`frame-ancestors 'self'`).
  - Rejects automated probe paths (`/.env`, `/.git`, `/wp-login`, etc.), known site-cloning automation signatures (`HTTrack`, `SiteSucker`, `WebCopier`, `nikto`, `sqlmap`), and cross-origin `POST /api/contact` submissions.
  - Enforces per-isolate sliding-window rate limiting on `/api/*` (`checkInMemoryRateLimit`).
- **Cloudflare Dashboard Free-Tier Recommended Toggles**:
  - **Security -> Bots -> Bot Fight Mode**: **On** (blocks automated scrapers at L7 before hitting Pages Functions).
  - **Security -> WAF -> Rate Limiting Rules (Free rule)**: Match URI Path `equals /api/contact`, `5 requests / 10 seconds` -> Block (`429`).
  - **Security -> Settings -> Under Attack Mode / Challenge Passage**: Always available instantaneously under traffic floods.

## 3. Mandatory Pre-Release Verification Checklist
Before promoting a build to production:
1. GitHub Actions [`ci.yml`](../.github/workflows/ci.yml) passes cleanly (`verify-build-audit` + `playwright-e2e`).
2. `npm audit --omit=dev` and `npm audit --audit-level=high` report zero unresolved high/critical advisories.
3. Preview URL verified across `1440px`, `768px`, and `390px` in both **Light Theme (default)** and user-toggled **Dark Theme**:
   - Dedicated `/custom/portfolio-intro.mp4` session curtain (zero Skip/Mute controls).
   - Transparent custom `portfolio-favicon.png` and Hero `portfolio-initial-avatar.png`.
   - Resume & CV downloads (`application/pdf`) and 13 certificate PNG viewer modal on mobile & desktop.
   - Landscape 3D carousel with Gold frames on BIS Runner-up + AI Jailbreak Winner and Silver frames on the other 4 certificates.

## 4. Rollback Procedure
- **Instant Dashboard Rollback (< 60s)**: Open **Cloudflare Dashboard -> Workers & Pages -> ronaldrex-portfolio -> Deployments**, choose the previous verified production deployment, and click **Rollback to this deployment**.
- **Source Rollback**: Revert the offending PR cleanly on `main` (`git revert <commit-sha>`) after CI passes.
