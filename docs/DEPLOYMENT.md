# Controlled Production Deployment & Rollback Guide

This runbook documents the free-tier Cloudflare Pages deployment model for the portfolio, separating non-production preview checks from explicit, manually approved production releases.

## 1. Branch & Deployment Governance
- **Repository**: Private GitHub repository (`RONALD-REX-7/my-portfolio`), default branch `main`.
- **Cloudflare Pages Project**: `ronaldrex-portfolio` (`https://ronaldrex-portfolio.pages.dev`, connected via the Cloudflare Workers & Pages GitHub App scoped strictly to `my-portfolio`).
- **Automatic Previews**: Enabled on non-production branches and pull requests via Cloudflare Pages' native Git integration (`*.ronaldrex-portfolio.pages.dev`).
- **Automatic Production Deploys**: **Disabled** in Cloudflare Pages (**Settings -> Builds & deployments -> Branch control -> Enable automatic production deployments = Off**). Pushing or merging to `main` runs GitHub Actions CI only; production never updates without explicit human approval.

## 2. Mandatory Pre-Release Verification Checklist
Before promoting a build to production, verify all checks pass cleanly on the candidate commit and preview URL:
1. GitHub Actions [`ci.yml`](../.github/workflows/ci.yml) passes cleanly (`verify-build-audit` + `playwright-e2e`).
2. `npm audit` and `npm audit --omit=dev` both report zero unresolved high/critical advisories.
3. Preview URL (`*.pages.dev`) visually verified across `1440px`, `1280px`, `1024px`, `768px`, `390px`, and `375px`:
   - Homepage WebGL2 core (`>= 768px`) / SVG fallback, custom cursor, and `Download Resume` button.
   - Resume (`RONALD REX RESUME.pdf`) and CV (`RONALD REX CV.pdf`) downloads return HTTP `200` with `application/pdf`.
   - All 13 certificate PDFs open via the in-browser modal viewer with `Open in New Tab` and zero certificate download buttons.
   - FormSubmit contact flow is activated and tested end to end.
   - Security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`) present on preview responses.
   - Cloudflare Web Analytics script loads without hurting Core Web Vitals or Accessibility.

## 3. Manual Production Release Procedure
No source code changes are needed to publish an approved commit:
1. Confirm the candidate commit on `main` has green GitHub Actions status checks.
2. In **Cloudflare Dashboard -> Workers & Pages -> ronaldrex-portfolio -> Deployments**, choose **Create deployment** (or **Retry/Rollback** on the validated `main` commit) **with explicit owner approval**, or run `npm run build` followed by a controlled `wrangler pages deploy dist/client --project-name ronaldrex-portfolio` targeting the confirmed build output directory.
3. Do not bind a custom domain until authorized separately.

## 4. Immediate Rollback Procedure
- **Instant Dashboard Rollback (Target < 60 seconds)**: Open **Cloudflare Dashboard -> Workers & Pages -> ronaldrex-portfolio -> Deployments**, locate the last verified production deployment, select the action menu, and click **Rollback to this deployment**.
- **Source Rollback**: Revert the offending PR/commit cleanly on `main` (`git revert <commit-sha>`), confirm GitHub Actions CI passes on the revert, then promote the clean commit manually.

## 5. Post-Release Smoke Verification
After promoting a production deployment:
1. Confirm HTTP `200` on `/`, `/about/`, `/projects/`, `/projects/sih26025/`, `/credentials/`, `/sitemap.xml`, and `/robots.txt`.
2. Confirm HTTP `200` and `application/pdf` on `/documents/RONALD%20REX%20RESUME.pdf` and `/documents/RONALD%20REX%20CV.pdf`.
3. Inspect response headers (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`) on both HTML routes and PDF assets.
4. Confirm FormSubmit inquiry delivery works from the live URL without console or CSP errors.
5. Verify Cloudflare Web Analytics records pageviews without extra tracking cookies.
