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

    // The decorative 2D background canvas is separate from the single WebGL2 scene.
    const webgl2CanvasCount = await page.locator('canvas').evaluateAll((canvases) =>
      canvases.filter((canvas) => (canvas as HTMLCanvasElement).getContext('webgl2') !== null).length,
    );
    expect(webgl2CanvasCount).toBeLessThanOrEqual(1);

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

  test('P8-04: Video intro without Skip/Mute controls, deep-hash bypass, and 0ms Crystal Cursor behavior', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const intro = page.locator('#rr-signature-intro');
    await expect(page.locator('#rr-intro-skip')).toHaveCount(0);
    await expect(intro.locator('button')).toHaveCount(0);
    const introVideo = intro.locator('video#rr-intro-video');
    if (await introVideo.count()) {
      await expect(introVideo).toHaveAttribute('src', '/media/portfolio-intro.mp4');
      await expect(introVideo).not.toHaveAttribute('poster', /.+/);
    }
    await expect(intro).toHaveCount(0, { timeout: 6000 });

    const isFine = await page.evaluate(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (isFine) {
      await page.mouse.move(400, 320);
      await page.mouse.move(620, 360, { steps: 6 });
      await expect(page.locator('#rr-cursor-layer img')).toBeVisible();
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

  test('P8-07: Deep-hash entry bypasses intro video cleanly without jumping to #contact', async ({
    page,
  }) => {
    await page.goto('/#about', { waitUntil: 'load' });
    await expect(page.locator('#rr-signature-intro')).toHaveCount(0);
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

  test('P8-11: Landscape 3D Carousel has clean header, Gold BIS/AI Jailbreak vs Silver remaining frames, and opens viewer', async ({
    page,
  }) => {
    await page.goto('/#recognitions-carousel', { waitUntil: 'load' });
    const carousel = page.locator('[aria-roledescription="carousel"]');
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel).toHaveAttribute('data-hydrated', 'true');

    // Showcase labels removed
    await expect(carousel).not.toContainText('3D Cylindrical Showcase - Click Any Certificate to Inspect');
    await expect(carousel).not.toContainText('Paused (3s Inspect)');
    await expect(carousel).not.toContainText('Auto-Rotating');

    const clearance = await carousel.evaluate((root) => {
      const stage = root.querySelector('div[style*="perspective"]');
      const activeCard = root.querySelector('article[aria-hidden="false"]');
      if (!stage || !activeCard) return null;
      const stageRect = stage.getBoundingClientRect();
      const cardRect = activeCard.getBoundingClientRect();
      return {
        topGap: cardRect.top - stageRect.top,
        bottomGap: stageRect.bottom - cardRect.bottom,
        cardWidth: cardRect.width,
        cardHeight: cardRect.height,
      };
    });
    expect(clearance).not.toBeNull();
    expect(clearance!.topGap).toBeGreaterThanOrEqual(8);
    expect(clearance!.bottomGap).toBeGreaterThanOrEqual(8);

    const viewportWidth = page.viewportSize()?.width ?? 1440;
    if (viewportWidth >= 768) {
      expect(clearance!.cardWidth).toBeGreaterThan(clearance!.cardHeight);
    }

    // Gold frame exclusively on BIS Runner-up (0) and AI Jailbreak Winner (1); Silver on remaining 4
    const slides = carousel.locator('article[aria-roledescription="slide"]');
    await expect(slides.nth(0)).toHaveAttribute('data-card-frame', 'gold');
    await expect(slides.nth(1)).toHaveAttribute('data-card-frame', 'gold');
    await expect(slides.nth(2)).toHaveAttribute('data-card-frame', 'silver');
    await expect(slides.nth(3)).toHaveAttribute('data-card-frame', 'silver');
    await expect(slides.nth(4)).toHaveAttribute('data-card-frame', 'silver');
    await expect(slides.nth(5)).toHaveAttribute('data-card-frame', 'silver');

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

  test('P8-14: Part 2 layout cleanup, AWS titles, TANCAM content balance, ThemeToggle light default, and edge security headers', async ({
    page,
    request,
  }) => {
    // 1. Custom PNG & MP4 assets load HTTP 200
    for (const asset of [
      '/images/brand/portfolio-favicon.png',
      '/images/brand/portfolio-initial-avatar.png',
      '/media/portfolio-intro.mp4',
    ]) {
      const res = await request.get(asset);
      expect(res.status(), `Asset ${asset} expected HTTP 200`).toBe(200);
    }

    // 2. Strict Light Theme default even when OS prefers dark
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/#home', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Toggle to Dark Theme via top-right animated button and persist across reload
    const toggleBtn = page.locator('header [data-theme-toggle]');
    await expect(toggleBtn).toBeVisible();
    await expect(toggleBtn).toHaveAttribute('data-hydrated', 'true');
    await toggleBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const toggleBtnReloaded = page.locator('header [data-theme-toggle]');
    await expect(toggleBtnReloaded).toHaveAttribute('data-hydrated', 'true');
    await toggleBtnReloaded.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // 3. Filter buttons removed from Capabilities & Projects
    await expect(page.locator('[data-cap-filter]')).toHaveCount(0);
    await expect(page.locator('[data-project-filter]')).toHaveCount(0);

    // 4. Exact AWS certification track titles
    const awsText = await page.locator('#aws-window').innerText();
    expect(awsText).toContain('1 - AWS Certified AI Practitioner - Foundation');
    expect(awsText).toContain('2 - AWS Certified Cloud Practitioner - Foundation');
    expect(awsText).toContain('3 - AWS Certified Developer - Associate');
    expect(awsText).toContain('4 - AWS Certified Solutions Architect - Associate');

    // 5. TANCAM left column includes rich ECHO VISION & team deliverables context
    const tancamText = await page.locator('#tancam-feature').innerText();
    expect(tancamText).toContain('Team METRYPHOR');
    expect(tancamText).toContain('ECHO VISION');
    expect(tancamText).toContain('SOLIDWORKS CAD');

    // 6. Security middleware blocks probe paths & automated scraper UA cleanly
    const probeRes = await request.get('/.env');
    expect(probeRes.status()).toBe(404);
    const botRes = await request.get('/', {
      headers: { 'User-Agent': 'HTTrack 3.0 Website Copier' },
    });
    expect(botRes.status()).toBe(403);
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
    await expect(page.locator('main')).toContainText('404');
    await expect(page.locator('main')).toContainText('Page not found.');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('main a[href="/"]')).toBeVisible();
  });

  test('P8-15: Complete SEO metadata, OG/Twitter cards, unique titles/descriptions, JSON-LD, sitemap, and robots.txt', async ({
    page,
    request,
  }) => {
    // 1. OG preview PNG & SEO discovery endpoints
    const ogImgRes = await request.get('/og-preview.png');
    expect(ogImgRes.status()).toBe(200);
    expect(ogImgRes.headers()['content-type'] ?? '').toContain('image/png');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('<loc>https://ronaldrex-portfolio.pages.dev/</loc>');

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('User-agent: Googlebot');
    expect(robotsText).toContain('Sitemap: https://ronaldrex-portfolio.pages.dev/sitemap.xml');

    // 2. Verify all 5 indexable routes have unique titles, descriptions, OG, Twitter, canonical, and valid JSON-LD
    const routes = [
      '/',
      '/projects/sih26025/',
      '/projects/lumaguard/',
      '/projects/quartzsentry/',
      '/projects/embeddedlab-os/',
    ] as const;

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const route of routes) {
      await page.goto(route, { waitUntil: 'load' });

      const title = await page.title();
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(title.length).toBeGreaterThan(20);
      expect(desc && desc.length).toBeGreaterThan(40);
      expect(seenTitles.has(title), `Duplicate title on ${route}`).toBe(false);
      expect(seenDescriptions.has(desc!), `Duplicate description on ${route}`).toBe(false);
      seenTitles.add(title);
      seenDescriptions.add(desc!);

      // Canonical URL matches exact origin + path
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://ronaldrex-portfolio.pages.dev${route}`,
      );
      await expect(page.locator('link[rel="sitemap"]')).toHaveAttribute('href', '/sitemap.xml');

      // Explicit indexable robots & googlebot tags (no accidental noindex)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index,\s*follow/i);
      await expect(page.locator('meta[name="googlebot"]')).toHaveAttribute('content', /index,\s*follow/i);

      // Open Graph & Twitter/X Cards
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        /^https:\/\/ronaldrex-portfolio\.pages\.dev\//,
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image',
      );
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
        'content',
        /^https:\/\/ronaldrex-portfolio\.pages\.dev\//,
      );

      // Valid parsed JSON-LD @graph
      const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
      expect(jsonLdRaw).toBeTruthy();
      const parsed = JSON.parse(jsonLdRaw!) as { '@graph': Array<{ '@type': string }> };
      const types = parsed['@graph'].map((node) => node['@type']);
      expect(types).toContain('WebSite');
      expect(types).toContain('Person');
      if (route === '/') {
        expect(types).toContain('ProfilePage');
      } else {
        expect(types).toContain('CreativeWork');
        expect(types).toContain('BreadcrumbList');
      }
    }
  });
});
