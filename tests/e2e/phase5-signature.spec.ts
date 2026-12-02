import { expect, test } from '@playwright/test';

test.describe('Phase 5 — Signature Intro, WebGL2 Telemetry Core, Cursor & Editorial Systems', () => {
  test('P5-01: First-visit intro runs once per session, unmounts cleanly, and skips on reload or reduced motion', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    // Session flag marks first visit and curtain cleans up promptly
    const introSeen = await page.evaluate(() => sessionStorage.getItem('rr_intro_seen'));
    expect(introSeen).toBe('1');
    await expect(page.locator('#rr-signature-intro')).toHaveCount(0, { timeout: 3000 });
    await expect(page.locator('main h1')).toContainText('RONALD REX C H');

    // Second navigation in same session bypasses intro immediately
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#rr-signature-intro')).toHaveCount(0);

    // Reduced motion also bypasses intro on fresh context
    const ctx = await page.context().browser()!.newContext({ reducedMotion: 'reduce' });
    const rmPage = await ctx.newPage();
    await rmPage.goto('http://127.0.0.1:4321/', { waitUntil: 'domcontentloaded' });
    await expect(rmPage.locator('#rr-signature-intro')).toHaveCount(0);
    await ctx.close();
  });

  test('P5-02: Hero Telemetry Stage renders SVG fallback on mobile/reduced-motion and interactive layers on desktop', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    await page.goto('/', { waitUntil: 'load' });

    const stage = page.locator('#hero-telemetry-stage');
    await expect(stage).toBeVisible();
    await expect(stage.locator('#telemetry-fallback-svg')).toBeAttached();

    // Interactive architectural layer buttons work across all viewports
    const siliconBtn = stage.getByRole('button', { name: /01 · Silicon/i });
    const cloudBtn = stage.getByRole('button', { name: /02 · Cloud\/IoT/i });
    await expect(siliconBtn).toHaveAttribute('aria-pressed', 'false');
    await siliconBtn.click();
    await expect(siliconBtn).toHaveAttribute('aria-pressed', 'true');
    await cloudBtn.click();
    await expect(siliconBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(cloudBtn).toHaveAttribute('aria-pressed', 'true');

    if (viewport && viewport.width < 768) {
      await expect(stage.locator('#telemetry-webgl-mount canvas')).toHaveCount(0);
      await expect(stage.locator('#telemetry-fallback-svg')).toBeVisible();
    }
  });

  test('P5-03: Custom pointer cursor activates only on fine-pointer desktop after mouse move', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    await page.goto('/', { waitUntil: 'load' });

    if (viewport && viewport.width >= 1024) {
      // Hover fine-pointer triggers mouse cursor activation
      await page.waitForTimeout(300);
      await page.mouse.move(400, 300);
      const isFine = await page.evaluate(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches);
      if (isFine) {
        await expect(page.locator('html')).toHaveClass(/rr-cursor-active/);
      }
    } else if (viewport && viewport.width < 768) {
      await expect(page.locator('html')).not.toHaveClass(/rr-cursor-active/);
    }
  });

  test('P5-04: Case study sticky waypoints and 1280x800 viewport check', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    try {
      for (const route of ['/', '/projects/sih26025', '/projects/lumaguard', '/projects/quartzsentry', '/projects/embeddedlab-os']) {
        await page.goto(`http://127.0.0.1:4321${route}`, { waitUntil: 'load' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        );
        expect(overflow, `${route} overflows at 1280x800`).toBe(true);
      }

      // Verify sticky waypoint updates when scrolling to System Architecture
      await page.goto('http://127.0.0.1:4321/projects/sih26025', { waitUntil: 'load' });
      const archSection = page.locator('#system-architecture');
      await archSection.scrollIntoViewIfNeeded();
      await expect(page.locator('a[data-waypoint="system-architecture"]')).toHaveAttribute(
        'aria-current',
        'location',
      );
    } finally {
      await context.close();
    }
  });
});
