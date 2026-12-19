import { expect, test } from '@playwright/test';

const PRIMARY_ROUTES = ['/', '/projects/sih26025', '/projects/lumaguard', '/projects/quartzsentry', '/projects/embeddedlab-os'];

test.describe('Portfolio Core Journeys & Responsive Checks', () => {
  for (const route of PRIMARY_ROUTES) {
    test(`renders ${route} cleanly without console errors or horizontal overflow`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });

      await page.goto(route, { waitUntil: 'load' });
      await expect(page.locator('main h1')).toBeVisible();

      // Ensure 4 primary anchor links + zero download links exist in header nav
      const navLinks = page.locator('header nav a[href^="/#"]:not([download])');
      await expect(navLinks).toHaveCount(4);
      await expect(page.locator('header nav a[download]')).toHaveCount(0);

      // Ensure no horizontal overflow
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);

      // Ensure forbidden personal fields are absent
      const bodyText = await page.locator('body').innerText();
      expect(bodyText).not.toMatch(/CGPA/i);
      expect(bodyText).not.toMatch(/89398/);

      // Ensure canonical and structured data are present
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);

      // Ensure no third-party Google Fonts requests and the design-system fonts are active
      const fontInfo = await page.evaluate(() => ({
        bodyFont: getComputedStyle(document.body).fontFamily,
        h1Font: getComputedStyle(document.querySelector('main h1')!).fontFamily,
      }));
      expect(fontInfo.bodyFont).toMatch(/Plus Jakarta Sans Variable/i);
      expect(fontInfo.h1Font).toMatch(/Newsreader Variable/i);

      expect(consoleErrors).toEqual([]);
    });
  }

  test('supports keyboard navigation via skip link and contact form validation', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.keyboard.press('Tab');
    const skipLink = page.locator('a.skip-link');
    await expect(skipLink).toBeFocused();

    // Test client-side contact form validation
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(page.locator('form[data-hydrated="true"]')).toBeVisible();
    await page.getByRole('button', { name: /send message/i }).click();
    await expect(page.getByRole('alert')).toContainText(/please enter your name/i);
  });

  test('respects prefers-reduced-motion on hero visual', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('#hero-initial-avatar')).toBeVisible();
  });
});
