import { expect, test } from '@playwright/test';
import { ALL_13_CREDENTIALS } from '../../src/data/credentials';

test.describe('Phase 8 - Single-Page Redesign, 3D RR, Crystal Cursor & 13 Real Certificate Previews', () => {
  test('P8-01: Single-page ordered sections, anchor nav, AWS Builder Center & ASCII hyphen headings', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/', { waitUntil: 'load' });

    const sectionOrder = await page
      .locator('main > section[id], footer ~ section[id], body > section[id], #contact')
      .evaluateAll((els) => Array.from(new Set(els.map((el) => el.id))));

    expect(sectionOrder).toEqual([
      'home',
      'about',
      'capabilities',
      'projects',
      'education',
      'credentials',
      'contact',
    ]);

    // Canonical URL uses ronaldrex-portfolio.pages.dev and page title uses ASCII hyphen
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://ronaldrex-portfolio.pages.dev/',
    );
    const title = await page.title();
    expect(title).not.toMatch(/[—–]/);

    // No typographic em/en dashes inside homepage headings
    const headingTexts = await page.locator('h1, h2, h3').allInnerTexts();
    for (const text of headingTexts) {
      expect(text, `Found non-ASCII dash in heading: ${text}`).not.toMatch(/[—–]/);
    }

    // AWS Builder Center profile link present & active
    const builderLink = page.locator('a[href="https://builder.aws.com/community/ronaldrex"]').first();
    await expect(builderLink).toBeVisible();
    await expect(builderLink).toHaveAttribute('target', '_blank');

    // Strictly at most 1 WebGL2 canvas sitewide
    const canvasCount = await page.locator('canvas').count();
    expect(canvasCount).toBeLessThanOrEqual(1);

    expect(consoleErrors).toEqual([]);
  });

  test('P8-02: Legacy /about, /projects, and /credentials routes redirect to homepage anchors', async ({
    page,
  }) => {
    for (const [legacy, expectedHash] of [
      ['/about', '#about'],
      ['/projects', '#projects'],
      ['/credentials', '#credentials'],
    ] as const) {
      await page.goto(legacy, { waitUntil: 'load' });
      await expect(page).toHaveURL(new RegExp(`\\/${expectedHash}$`));
      await expect(page.locator('main h1')).toContainText('RONALD REX C H');
    }
  });

  test('P8-03: All 13 certificate preview WebP assets load cleanly with non-zero dimensions and HTTP 200', async ({
    page,
    request,
  }) => {
    expect(ALL_13_CREDENTIALS).toHaveLength(13);

    for (const cred of ALL_13_CREDENTIALS) {
      const res = await request.get(cred.previewImageUrl!);
      expect(res.status(), `Preview HTTP 200 expected for ${cred.id}`).toBe(200);
    }

    await page.goto('/#credentials', { waitUntil: 'load' });

    for (const selector of ['#aws-window', '#nptel-diagonal', '#tancam-feature', '#recognitions-carousel']) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
    }

    const previewReport = await page.locator('img[src*="/images/certificates/"]').evaluateAll((imgs) =>
      imgs.map((img) => {
        const image = img as HTMLImageElement;
        return {
          src: image.getAttribute('src'),
          complete: image.complete,
          naturalWidth: image.naturalWidth,
        };
      }),
    );

    expect(previewReport.length).toBeGreaterThanOrEqual(13);
    for (const item of previewReport) {
      expect(item.complete, `${item.src} failed to load`).toBe(true);
      expect(item.naturalWidth, `${item.src} has naturalWidth 0`).toBeGreaterThan(0);
    }
  });

  test('P8-04: Intro Skip button, deep-hash bypass, and Crystal Arrow SVG cursor desktop behavior', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const intro = page.locator('#rr-signature-intro');
    const skipBtn = page.locator('#rr-intro-skip');
    if (await skipBtn.isVisible()) {
      await skipBtn.click();
    }
    await expect(intro).toHaveCount(0, { timeout: 2500 });

    const isFine = await page.evaluate(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (isFine) {
      await page.mouse.move(400, 320);
      await page.mouse.move(620, 360, { steps: 6 });
      await expect(page.locator('#rr-cursor-layer svg path').first()).toBeVisible();
      await expect(page.locator('html')).toHaveClass(/rr-cursor-active/);
    } else {
      await expect(page.locator('#rr-cursor-layer')).toHaveCount(0);
    }
  });
});
