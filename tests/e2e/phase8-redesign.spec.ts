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
      await skipBtn.click({ timeout: 2500 }).catch(() => {});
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

  test('P8-05: Inline code renders as semantic <code> elements with zero literal backticks', async ({
    page,
  }) => {
    for (const route of [
      '/',
      '/projects/sih26025',
      '/projects/lumaguard',
      '/projects/quartzsentry',
      '/projects/embeddedlab-os',
    ]) {
      await page.goto(route, { waitUntil: 'load' });
      const backtickMatches = await page.locator('main').evaluate((main) => {
        const text = (main as HTMLElement).innerText ?? '';
        return text.match(/`[^`\n]+`/g) ?? [];
      });
      expect(backtickMatches, `Literal backticks found on ${route}`).toEqual([]);
      const codeCount = await page.locator('main code').count();
      expect(codeCount, `Expected semantic <code> elements on ${route}`).toBeGreaterThan(0);
    }
  });

  test('P8-06: Document viewer modal header & aria-label adapt to Resume, CV, and Certificate', async ({
    page,
  }) => {
    await page.goto('/#home', { waitUntil: 'load' });
    await expect(page.locator('[role="dialog"]')).toHaveAttribute('data-hydrated', 'true');

    const heroResumeBtn = page.locator('button[data-doc-type="resume"]').first();
    await heroResumeBtn.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Resume Document Viewer');
    await expect(dialog.locator('button[aria-label="Close resume viewer"]')).toBeVisible();
    await dialog.locator('button[aria-label="Close resume viewer"]').click();
    await expect(dialog).toBeHidden();

    const cvBtn = page.locator('#professional-documents button[data-doc-type="cv"]').first();
    await cvBtn.scrollIntoViewIfNeeded();
    await cvBtn.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Curriculum Vitae Document Viewer');
    await expect(dialog.locator('button[aria-label="Close CV viewer"]')).toBeVisible();
    await dialog.locator('button[aria-label="Close CV viewer"]').click();
    await expect(dialog).toBeHidden();

    const certBtn = page.locator('#aws-window button[data-view-pdf]').first();
    await certBtn.scrollIntoViewIfNeeded();
    await certBtn.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Certificate Document Viewer');
    await expect(dialog.locator('button[aria-label="Close certificate viewer"]')).toBeVisible();
    await dialog.locator('button[aria-label="Close certificate viewer"]').click();
  });

  test('P8-07: Rapid double-click on Skip Intro dismisses curtain without jumping to #contact', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const skipBtn = page.locator('#rr-intro-skip');
    await expect(skipBtn).toBeVisible();
    await skipBtn.dblclick();
    await expect(page.locator('#rr-signature-intro')).toHaveCount(0, { timeout: 2500 });
    await page.waitForTimeout(150);
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeLessThan(20);
    expect(page.url()).not.toContain('#contact');
  });

  test('P8-08: Scrollspy highlights Home, Projects, Credentials, and Contact while scrolling', async ({
    page,
  }) => {
    await page.goto('/#home', { waitUntil: 'load' });
    await expect(page.locator('a[data-nav-section="home"]')).toHaveAttribute('aria-current', 'location');

    for (const sectionId of ['projects', 'credentials', 'contact']) {
      await page.evaluate((id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }, sectionId);
      await page.waitForTimeout(200);
      await expect(page.locator(`a[data-nav-section="${sectionId}"]`)).toHaveAttribute(
        'aria-current',
        'location',
      );
    }
  });

  test('P8-09: Architecture SVGs fit all labels cleanly inside their containers including Simulated Telemetry Demo', async ({
    page,
  }) => {
    for (const slug of ['sih26025', 'lumaguard', 'quartzsentry', 'embeddedlab-os']) {
      await page.goto(`/projects/${slug}`, { waitUntil: 'load' });
      const overflowReport = await page.locator('figure svg').first().evaluate((svg) => {
        const texts = Array.from(svg.querySelectorAll('text'));
        const issues: string[] = [];
        for (const t of texts) {
          const box = (t as SVGTextElement).getBBox();
          if (box.x < 10 || box.x + box.width > 830) {
            issues.push(`Text "${t.textContent}" exceeds SVG horizontal margin: x=${box.x}, w=${box.width}`);
          }
        }
        return issues;
      });
      expect(overflowReport, `SVG text overflow on ${slug}`).toEqual([]);
    }

    await page.goto('/projects/sih26025', { waitUntil: 'load' });
    const pillFit = await page.locator('figure svg').first().evaluate((svg) => {
      const targetText = Array.from(svg.querySelectorAll('text')).find((el) =>
        el.textContent?.includes('Simulated Telemetry Demo'),
      );
      if (!targetText) return null;
      const tb = (targetText as SVGTextElement).getBBox();
      const pillRect = targetText.previousElementSibling as SVGRectElement | null;
      const rb = pillRect?.getBBox();
      return rb
        ? {
            textBox: { x: tb.x, width: tb.width },
            rectBox: { x: rb.x, width: rb.width },
          }
        : null;
    });
    expect(pillFit).not.toBeNull();
    expect(pillFit!.textBox.x).toBeGreaterThanOrEqual(pillFit!.rectBox.x);
    expect(pillFit!.textBox.x + pillFit!.textBox.width).toBeLessThanOrEqual(
      pillFit!.rectBox.x + pillFit!.rectBox.width,
    );
  });

  test('P8-10: NPTEL Cloud Computing and ML cards share balanced light surface treatment and height', async ({
    page,
  }) => {
    await page.goto('/#nptel-diagonal', { waitUntil: 'load' });
    const frames = page.locator('#nptel-diagonal article');
    await expect(frames).toHaveCount(2);

    const styles = await frames.evaluateAll((cards) =>
      cards.map((card) => {
        const rect = card.getBoundingClientRect();
        return {
          bg: getComputedStyle(card).backgroundColor,
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      }),
    );

    expect(styles[0].bg).toBe(styles[1].bg);
    const viewportWidth = page.viewportSize()?.width ?? 1440;
    if (viewportWidth >= 768) {
      expect(Math.abs(styles[0].width - styles[1].width)).toBeLessThanOrEqual(4);
      expect(Math.abs(styles[0].height - styles[1].height)).toBeLessThanOrEqual(4);
    }
  });

  test('P8-11: 3D Carousel active card has unclipped top clearance, pauses 3s on click only, and opens image viewer', async ({
    page,
  }) => {
    await page.goto('/#recognitions-carousel', { waitUntil: 'load' });
    const carousel = page.locator('[aria-roledescription="carousel"]');
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel).toHaveAttribute('data-hydrated', 'true');

    const clearance = await carousel.evaluate((root) => {
      const stage = root.querySelector('[data-cursor-label="Drag 3D"]');
      const activeCard = root.querySelector('article[aria-hidden="false"]');
      if (!stage || !activeCard) return null;
      const stageRect = stage.getBoundingClientRect();
      const cardRect = activeCard.getBoundingClientRect();
      return {
        topGap: cardRect.top - stageRect.top,
        bottomGap: stageRect.bottom - cardRect.bottom,
      };
    });
    expect(clearance).not.toBeNull();
    expect(clearance!.topGap).toBeGreaterThanOrEqual(8);
    expect(clearance!.bottomGap).toBeGreaterThanOrEqual(8);

    // Zero "View Certificate" buttons anywhere inside credentials
    await expect(page.locator('#credentials').getByRole('button', { name: /view certificate/i })).toHaveCount(0);

    // Clicking carousel certificate preview pauses 3s & opens viewer modal
    const cardPreviewBtn = carousel.locator('article[aria-hidden="false"] button[aria-label*="certificate preview"]').first();
    await cardPreviewBtn.click({ force: true });
    await expect(carousel).toHaveAttribute('data-paused', 'true');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toBeVisible();

    // Custom cursor sits above open certificate modal cleanly
    const isFine = await page.evaluate(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (isFine) {
      await page.mouse.move(400, 300, { steps: 3 });
      const zCursor = await page.locator('#rr-cursor-layer').evaluate((el) => Number(getComputedStyle(el).zIndex));
      const zModal = await dialog.evaluate((el) => Number(getComputedStyle(el).zIndex));
      expect(zCursor).toBeGreaterThan(zModal);
    }

    await dialog.locator('button[aria-label="Close certificate viewer"]').click();
  });

  test('P8-13: Corrections & Enhancements branding, Liquid Hero Reveal, header dot, and footer text', async ({
    page,
  }) => {
    await page.goto('/#home', { waitUntil: 'load' });
    await expect(page.locator('header')).toContainText('Open to Internships');
    await expect(page.locator('#home')).not.toContainText('Expected May 2028 - Chennai');
    await expect(page.locator('footer')).toContainText('Personal & Professional Identification');
    await expect(page.locator('header nav a[download]')).toHaveCount(0);

    const isFine = await page.evaluate(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (isFine) {
      const heroTitle = page.locator('#home h1[data-liquid-reveal]');
      await heroTitle.hover();
      await expect(heroTitle).toHaveAttribute('data-liquid-active', 'true');
    }
  });

  test('P8-12: All 4 homepage project cards display loaded preview images and 404 route is styled', async ({
    page,
  }) => {
    await page.goto('/#projects', { waitUntil: 'load' });
    const projectImgLocators = await page.locator('#projects article[data-project-card] img').all();
    expect(projectImgLocators).toHaveLength(4);
    for (const imgLoc of projectImgLocators) {
      await imgLoc.scrollIntoViewIfNeeded();
      await expect(imgLoc).toHaveJSProperty('complete', true);
      const natWidth = await imgLoc.evaluate((el) => (el as HTMLImageElement).naturalWidth);
      expect(natWidth, `${await imgLoc.getAttribute('src')} failed to load`).toBeGreaterThan(0);
    }

    const res404 = await page.goto('/nonexistent-route-verification', { waitUntil: 'load' });
    expect(res404?.status()).toBe(404);
    await expect(page.locator('main')).toContainText('HTTP 404 // ROUTE NOT FOUND');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('main a[href="/"]')).toBeVisible();
  });
});
