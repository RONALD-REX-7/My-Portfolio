import { expect, test } from '@playwright/test';
import { PROFESSIONAL_DOCUMENTS, RESUME_DOCUMENT, CV_DOCUMENT } from '../../src/data/profile';

const ROUTES_TO_CHECK = [
  '/',
  '/projects/sih26025',
  '/projects/lumaguard',
  '/projects/quartzsentry',
  '/projects/embeddedlab-os',
] as const;

const ALLOWED_DOWNLOAD_URLS = new Set(PROFESSIONAL_DOCUMENTS.map((d) => d.href));

test.describe('Phase 6 - Resume & CV Integration & Strict Download Policy', () => {
  test('P6-01: Both public PDF assets resolve HTTP 200 with valid PDF bytes and exact lengths', async ({
    request,
  }) => {
    for (const doc of PROFESSIONAL_DOCUMENTS) {
      const response = await request.get(doc.href);
      expect(response.status(), `HTTP 200 expected for ${doc.filename}`).toBe(200);
      expect(response.headers()['content-type'] ?? '').toMatch(/application\/pdf/i);

      const body = await response.body();
      expect(body.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      expect(body.byteLength).toBe(doc.bytes);
    }
  });

  test('P6-02: Homepage hero Download Resume and View Resume Online actions work without exposing CV in hero', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/', { waitUntil: 'load' });

    const heroSection = page.locator('#home');
    const resumeBtn = heroSection.getByRole('link', { name: /download resume/i });
    await expect(resumeBtn).toBeVisible();
    await expect(resumeBtn).toHaveAttribute('href', RESUME_DOCUMENT.href);
    await expect(resumeBtn).toHaveAttribute('download', RESUME_DOCUMENT.filename);

    // Hero must not expose CV download; CV lives in #professional-documents
    await expect(heroSection.locator(`a[href="${CV_DOCUMENT.href}"]`)).toHaveCount(0);
    await expect(heroSection.getByRole('link', { name: /download cv|curriculum vitae/i })).toHaveCount(0);
    await expect(heroSection.getByRole('button', { name: /view resume online/i })).toBeVisible();

    // Explore Projects & About links stay visible
    await expect(heroSection.getByRole('link', { name: /explore projects/i })).toBeVisible();
    await expect(heroSection.getByRole('link', { name: /^about$/i })).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await resumeBtn.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(RESUME_DOCUMENT.filename);

    expect(consoleErrors).toEqual([]);
  });

  test('P6-03: Global navigation Resume link functions across desktop & mobile on every route', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();

    for (const route of ['/', '/projects/sih26025', '/projects/lumaguard']) {
      await page.goto(route, { waitUntil: 'load' });

      if (viewport && viewport.width < 768) {
        const toggle = page.locator('#mobile-menu-toggle');
        await expect(toggle).toBeVisible();
        await toggle.click();
      }

      const navResume = page.locator('header nav a[download]').first();
      await expect(navResume, `${route}: nav Resume link should be visible`).toBeVisible();
      await expect(navResume).toHaveAttribute('href', RESUME_DOCUMENT.href);
      await expect(navResume).toHaveAttribute('download', RESUME_DOCUMENT.filename);

      if (route === '/projects/sih26025') {
        const downloadPromise = page.waitForEvent('download');
        await navResume.click();
        const download = await downloadPromise;
        expect(download.suggestedFilename()).toBe(RESUME_DOCUMENT.filename);
      }
    }
  });

  test('P6-04: Credentials Professional Documents section displays View Online + Download for Resume & CV and preserves viewer-only certificates', async ({
    page,
  }) => {
    await page.goto('/#professional-documents', { waitUntil: 'load' });

    const docsSection = page.locator('#professional-documents');
    await docsSection.scrollIntoViewIfNeeded();
    await expect(docsSection).toBeVisible();
    await expect(docsSection).toContainText('Professional Documents');
    await expect(docsSection.getByRole('button', { name: /view online/i })).toHaveCount(2);
    await expect(docsSection).toContainText(RESUME_DOCUMENT.filename);
    await expect(docsSection).toContainText(CV_DOCUMENT.filename);
    await expect(docsSection).toContainText(RESUME_DOCUMENT.sizeLabel);
    await expect(docsSection).toContainText(CV_DOCUMENT.sizeLabel);

    const cards = docsSection.locator('article');
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toContainText('Resume');
    await expect(cards.nth(0)).toContainText(RESUME_DOCUMENT.filename);
    await expect(cards.nth(1)).toContainText('Curriculum Vitae');
    await expect(cards.nth(1)).toContainText(CV_DOCUMENT.filename);

    // Download Resume
    const resumeLink = cards.nth(0).getByRole('link', { name: /download resume/i });
    const resumeDlPromise = page.waitForEvent('download');
    await resumeLink.click();
    const resumeDl = await resumeDlPromise;
    expect(resumeDl.suggestedFilename()).toBe(RESUME_DOCUMENT.filename);

    // Download CV
    const cvLink = cards.nth(1).getByRole('link', { name: /download cv/i });
    const cvDlPromise = page.waitForEvent('download');
    await cvLink.click();
    const cvDl = await cvDlPromise;
    expect(cvDl.suggestedFilename()).toBe(CV_DOCUMENT.filename);

    // Strict download policy across ALL routes: ONLY Resume & CV hrefs may carry `download`
    for (const route of ROUTES_TO_CHECK) {
      await page.goto(route, { waitUntil: 'load' });
      const downloadHrefs = await page
        .locator('a[download]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));

      expect(downloadHrefs.length, `${route}: expected at least header Resume link`).toBeGreaterThanOrEqual(1);
      for (const href of downloadHrefs) {
        expect(
          ALLOWED_DOWNLOAD_URLS.has(href),
          `${route}: Unexpected [download] href "${href}"`,
        ).toBe(true);
      }

      // Certificate PDFs never get [download]
      await expect(page.locator('a[href^="/certificates/"][download]')).toHaveCount(0);
    }
  });
});
