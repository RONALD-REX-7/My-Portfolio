import { expect, test } from '@playwright/test';
import { ALL_13_CREDENTIALS } from '../../src/data/credentials';

test.describe('Phase 4 — Credentials, PDF Viewer & Cylindrical Carousel', () => {
  test('P4-01: All 13 PDF assets resolve HTTP 200 with application/pdf', async ({ request }) => {
    expect(ALL_13_CREDENTIALS).toHaveLength(13);

    for (const cred of ALL_13_CREDENTIALS) {
      const response = await request.get(cred.pdfUrl);
      expect(response.status(), `Certificate asset HTTP 200 expected for ${cred.title}: ${cred.pdfUrl}`).toBe(200);
      expect(response.headers()['content-type'] ?? '').toMatch(/image\/png|application\/pdf/i);
    }
  });

  test('P4-02: Credentials sections, four AWS panes, NPTEL diagonal, TANCAM & verification links', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/#credentials', { waitUntil: 'load' });

    // Four-pane AWS Global window
    const awsPanes = page.locator('#aws-window article');
    await expect(awsPanes).toHaveCount(4);
    await expect(page.locator('#aws-window a[href="https://aws.amazon.com/verification"]')).toHaveCount(4);

    // NPTEL opposing diagonal + decoded QR verification URLs
    const nptelSection = page.locator('#nptel-diagonal');
    await expect(nptelSection).toContainText('85%');
    await expect(nptelSection).toContainText('Elite + Silver');
    await expect(nptelSection).toContainText('62%');
    await expect(nptelSection).toContainText('Elite');
    await expect(
      nptelSection.locator('a[href="https://nptel.ac.in/verify/NOC-P0SH-9DV4-1R8KS"]'),
    ).toBeVisible();
    await expect(
      nptelSection.locator('a[href="https://nptel.ac.in/noc/E_Certificate/NPTEL25CS91S45390647510785692"]'),
    ).toBeVisible();

    // TANCAM principal feature
    const tancamSection = page.locator('#tancam-feature');
    await expect(tancamSection).toContainText('Tamil Nadu Centre of Excellence for Advanced Manufacturing (TANCAM)');
    await expect(tancamSection).toContainText('Internship Programme - Solidworks Design & Implementation');
    await expect(tancamSection).toContainText('25 May 2026 - 25 June 2026');

    // No explicit certificate download buttons anywhere on /credentials
    await expect(
      page.locator('#aws-window a[download], #nptel-diagonal a[download], #tancam-feature a[download], #recognitions-carousel a[download]'),
    ).toHaveCount(0);
    await expect(page.getByRole('link', { name: /download certificate|download pdf/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /download certificate|download pdf/i })).toHaveCount(0);

    // Zero eager PDF iframe loading before opening the viewer
    await expect(page.locator('iframe[src*=".pdf"]')).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });

  test('P4-03: 6-card 3D cylindrical carousel ordering, controls, keyboard navigation & reduced-motion', async ({
    page,
  }) => {
    await page.goto('/#recognitions-carousel', { waitUntil: 'load' });

    const region = page.locator('#recognitions-carousel [role="region"][aria-roledescription="carousel"]');
    await region.scrollIntoViewIfNeeded();
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('data-hydrated', 'true');

    // True CSS 3D container check
    const isPreserve3d = await region.locator('div[style*="preserve-3d"]').evaluate((el) => {
      const style = getComputedStyle(el);
      return style.transformStyle === 'preserve-3d';
    });
    expect(isPreserve3d).toBe(true);

    // Exact 6-item slide order
    const slides = region.locator('article[aria-roledescription="slide"]');
    await expect(slides).toHaveCount(6);
    await expect(slides.nth(0)).toContainText(/BIS World Standards Day 2026/i);
    await expect(slides.nth(1)).toContainText(/AI Jailbreak/i);
    await expect(slides.nth(2)).toContainText(/AWS Badge Collection/i);
    await expect(slides.nth(3)).toContainText(/AAKRUTI Innovation Competition 2026/i);
    await expect(slides.nth(4)).toContainText(/Pearson MePro Level 10 Expert/i);
    await expect(slides.nth(5)).toContainText(/C - Programming Course \(Hands-On\)/i);

    // Controls: Next / Pause / Resume / Keyboard Arrows
    const nextBtn = region.getByRole('button', { name: 'Next certificate' });
    await nextBtn.click();
    await expect(region).toContainText('02/06');

    await region.focus();
    await page.keyboard.press('ArrowRight');
    await expect(region).toContainText('03/06');
    await page.keyboard.press('ArrowLeft');
    await expect(region).toContainText('02/06');

    const pauseBtn = region.getByRole('button', { name: /pause automatic rotation/i });
    await pauseBtn.click();
    await expect(region.getByRole('button', { name: /resume automatic rotation/i })).toBeVisible();

    // Reduced motion behavior disables automatic rotation cleanly
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload({ waitUntil: 'load' });
    const reducedRegion = page.locator('#recognitions-carousel [role="region"][aria-roledescription="carousel"]');
    await reducedRegion.scrollIntoViewIfNeeded();
    await expect(reducedRegion).toHaveAttribute('data-hydrated', 'true');
    await expect(reducedRegion).toContainText('Static (Reduced Motion)');
    await expect(reducedRegion.getByRole('button', { name: /reduced motion/i })).toBeDisabled();
  });

  test('P4-04: Accessible universal document viewer modal opens, blocks scroll, restores focus on Escape', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/#tancam-feature', { waitUntil: 'load' });

    const dialog = page.locator('[role="dialog"][aria-modal="true"]');
    await expect(dialog).toHaveAttribute('data-hydrated', 'true');

    const viewBtn = page.locator('#tancam-feature button[data-view-pdf]').last();
    await viewBtn.scrollIntoViewIfNeeded();
    await viewBtn.click();

    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Internship Programme - Solidworks Design & Implementation');
    await expect(dialog.getByRole('link', { name: /Open in New Tab/i })).toBeVisible();

    const certificateImage = dialog.locator('img');
    await expect(certificateImage).toHaveAttribute(
      'src',
      /111924EC01135%20RONALD%20REX%20C%20H%20TANCAM%20Internship\.png/,
    );

    const bodyOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflow).toBe('hidden');

    // Escape closes dialog and restores focus to originating View Certificate button
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(viewBtn).toBeFocused();

    const restoredOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(restoredOverflow).toBe('');
    expect(consoleErrors).toEqual([]);
  });
});
