import { expect, test } from '@playwright/test';
import type { Locator, Page, Request, Response } from '@playwright/test';

const PRIMARY_ROUTES = ['/', '/projects/sih26025'] as const;
const PROJECT_SPECS = [
  {
    slug: 'sih26025',
    title: 'MINE GUARD (SIH26025)',
    shortNamePattern: /MINE\s*GUARD/i,
    maturityPattern: /Stage\s*2[–-]3/i,
    repoUrl: 'https://github.com/RONALD-REX-7/SIH26025',
    demoUrl: 'https://mineguard-sih26025.vercel.app/',
  },
  {
    slug: 'lumaguard',
    title: 'LumaGuard',
    shortNamePattern: /LumaGuard/i,
    maturityPattern: /Stage\s*4:\s*Hardware Bench Tested/i,
    repoUrl: 'https://github.com/RONALD-REX-7/LumaGuard',
    demoUrl: null,
  },
  {
    slug: 'quartzsentry',
    title: 'QUARTZSENTRY',
    shortNamePattern: /QUARTZSENTRY/i,
    maturityPattern: /Stage\s*3:\s*Software Tested/i,
    repoUrl: 'https://github.com/RONALD-REX-7/QUARTZSENTRY',
    demoUrl: 'https://quartzsentry-prototype.vercel.app',
  },
  {
    slug: 'embeddedlab-os',
    title: 'EmbeddedLab OS',
    shortNamePattern: /EmbeddedLab\s*OS/i,
    maturityPattern: /Stage\s*3:\s*Software Tested/i,
    repoUrl: 'https://github.com/RONALD-REX-7/EmbeddedLab-OS',
    demoUrl: 'https://embeddedlab-os.vercel.app/',
  },
] as const;

const ALL_HTML_ROUTES = [
  '/',
  '/projects/sih26025',
  '/projects/lumaguard',
  '/projects/quartzsentry',
  '/projects/embeddedlab-os',
] as const;

const AWS_CERT_CASES = [
  {
    name: 'AWS Certified Solutions Architect – Associate',
    pattern: /AWS Certified Solutions Architect\s*[–-]\s*Associate/i,
    credlyUrl: 'https://www.credly.com/badges/b662ec17-f239-48bd-b5d9-a7685d13be7a',
  },
  {
    name: 'AWS Certified Developer – Associate',
    pattern: /AWS Certified Developer\s*[–-]\s*Associate/i,
    credlyUrl: 'https://www.credly.com/badges/5e338e11-1247-412a-926c-031eb4d5e2a4',
  },
  {
    name: 'AWS Certified Cloud Practitioner',
    pattern: /AWS Certified Cloud Practitioner/i,
    credlyUrl: 'https://www.credly.com/badges/9176f0c6-a291-4072-a332-55abd5c9b6f8',
  },
  {
    name: 'AWS Certified AI Practitioner',
    pattern: /AWS Certified AI Practitioner/i,
    credlyUrl: 'https://www.credly.com/badges/42dd44ed-6a82-4ee9-8733-e7bc202223b9',
  },
] as const;

const ALLOWED_CONTACT_HREFS = new Set([
  'mailto:ronaldrexch@gmail.com',
  'https://www.linkedin.com/in/ron-rex',
  'https://builder.aws.com/community/ronaldrex',
  'https://github.com/RONALD-REX-7',
]);

interface RuntimeTelemetry {
  pageErrors: string[];
  consoleErrors: string[];
  failedSameOriginResponses: string[];
}

interface ContrastViolation {
  tag: string;
  textPreview: string;
  ratio: number;
  minRatio: number;
  fg: string;
  bg: string;
}

function attachRuntimeTelemetry(page: Page): RuntimeTelemetry {
  const telemetry: RuntimeTelemetry = {
    pageErrors: [],
    consoleErrors: [],
    failedSameOriginResponses: [],
  };

  page.on('pageerror', (err: Error) => {
    telemetry.pageErrors.push(err.message);
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      telemetry.consoleErrors.push(msg.text());
    }
  });

  page.on('response', (res: Response) => {
    const url = res.url();
    if (url.startsWith('http://127.0.0.1:4321') && res.status() >= 400) {
      telemetry.failedSameOriginResponses.push(`${res.status()} ${url}`);
    }
  });

  return telemetry;
}

function assertCleanTelemetry(telemetry: RuntimeTelemetry, contextLabel: string): void {
  expect(telemetry.pageErrors, `${contextLabel}: uncaught page errors`).toEqual([]);
  expect(telemetry.consoleErrors, `${contextLabel}: console errors`).toEqual([]);
  expect(
    telemetry.failedSameOriginResponses,
    `${contextLabel}: failed same-origin HTTP responses`,
  ).toEqual([]);
}

function normalizeHref(rawHref: string): string {
  return rawHref.trim().replace(/\/+$/, '');
}

async function settleScrollReveals(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';

    const step = Math.max(240, Math.floor(window.innerHeight * 0.75));
    const maxScroll = document.documentElement.scrollHeight;
    for (let y = 0; y <= maxScroll; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, maxScroll);
    await new Promise((resolve) => setTimeout(resolve, 780));
    window.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 220));
    root.style.scrollBehavior = previousScrollBehavior;
  });
}

async function auditContrastOnPage(page: Page): Promise<ContrastViolation[]> {
  return page.evaluate(() => {
    type Rgb = { r: number; g: number; b: number };
    type Rgba = { r: number; g: number; b: number; a: number };

    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const parseChannel = (token: string): number => {
      const trimmed = token.trim();
      if (trimmed.endsWith('%')) {
        return Math.max(0, Math.min(255, (Number.parseFloat(trimmed) / 100) * 255));
      }
      return Math.max(0, Math.min(255, Number.parseFloat(trimmed)));
    };

    const parseAlpha = (token: string | undefined): number => {
      if (!token) return 1;
      const trimmed = token.trim();
      if (trimmed.endsWith('%')) {
        return Math.max(0, Math.min(1, Number.parseFloat(trimmed) / 100));
      }
      return Math.max(0, Math.min(1, Number.parseFloat(trimmed)));
    };

    const parseCssColor = (raw: string): Rgba | null => {
      const value = raw.trim().toLowerCase();
      if (!value || value === 'transparent') {
        return { r: 0, g: 0, b: 0, a: 0 };
      }

      const commaMatch = value.match(
        /^rgba?\(\s*([0-9.%]+)\s*,\s*([0-9.%]+)\s*,\s*([0-9.%]+)(?:\s*,\s*([0-9.%]+))?\s*\)$/,
      );
      if (commaMatch) {
        return {
          r: parseChannel(commaMatch[1] ?? '0'),
          g: parseChannel(commaMatch[2] ?? '0'),
          b: parseChannel(commaMatch[3] ?? '0'),
          a: parseAlpha(commaMatch[4]),
        };
      }

      const spaceMatch = value.match(
        /^rgba?\(\s*([0-9.%]+)\s+([0-9.%]+)\s+([0-9.%]+)(?:\s*\/\s*([0-9.%]+))?\s*\)$/,
      );
      if (spaceMatch) {
        return {
          r: parseChannel(spaceMatch[1] ?? '0'),
          g: parseChannel(spaceMatch[2] ?? '0'),
          b: parseChannel(spaceMatch[3] ?? '0'),
          a: parseAlpha(spaceMatch[4]),
        };
      }

      if (!ctx) return null;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = raw;
      ctx.fillRect(0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      return {
        r: data[0] ?? 0,
        g: data[1] ?? 0,
        b: data[2] ?? 0,
        a: (data[3] ?? 0) / 255,
      };
    };

    const compositeOver = (fg: Rgba, bg: Rgb): Rgb => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
    });

    const linearize = (channel: number): number => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };

    const luminance = (rgb: Rgb): number =>
      0.2126 * linearize(rgb.r) + 0.7152 * linearize(rgb.g) + 0.0722 * linearize(rgb.b);

    const contrastRatio = (c1: Rgb, c2: Rgb): number => {
      const l1 = luminance(c1);
      const l2 = luminance(c2);
      const lighter = Math.max(l1, l2);
      const darker = Math.min(l1, l2);
      return (lighter + 0.05) / (darker + 0.05);
    };

    const isElementHidden = (el: Element, style: CSSStyleDeclaration): boolean => {
      if (style.display === 'none' || style.visibility === 'hidden') return true;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return true;
      if (style.position === 'absolute' && rect.width <= 2 && rect.height <= 2) return true;
      return false;
    };

    const getAncestorChain = (el: Element): Array<{ el: Element; style: CSSStyleDeclaration }> => {
      const chain: Array<{ el: Element; style: CSSStyleDeclaration }> = [];
      let current: Element | null = el;
      while (current) {
        chain.push({ el: current, style: getComputedStyle(current) });
        current = current.parentElement;
      }
      chain.reverse();
      return chain;
    };

    const formatRgb = (rgb: Rgb): string =>
      `rgb(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)})`;

    const violations: ContrastViolation[] = [];
    const candidates = document.body.querySelectorAll(
      'p, a, button, h1, h2, h3, h4, h5, h6, li, span, label, input, textarea, dt, dd, strong, em, small, code',
    );

    for (const el of candidates) {
      if (el.closest('[aria-hidden="true"], svg, script, style, noscript, template')) {
        continue;
      }

      const hasDirectText = Array.from(el.childNodes).some(
        (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim().length > 0,
      );
      if (!hasDirectText) continue;

      const chain = getAncestorChain(el);
      const leafStyle = chain[chain.length - 1]?.style;
      if (!leafStyle) continue;
      if (isElementHidden(el, leafStyle)) continue;

      let effectiveOpacity = 1;
      let anyAncestorHidden = false;
      for (const node of chain) {
        if (node.style.display === 'none' || node.style.visibility === 'hidden') {
          anyAncestorHidden = true;
          break;
        }
        const op = Number.parseFloat(node.style.opacity);
        effectiveOpacity *= Number.isNaN(op) ? 1 : op;
      }
      if (anyAncestorHidden || effectiveOpacity < 0.05) continue;

      let bg: Rgb = { r: 255, g: 255, b: 255 };
      for (const node of chain) {
        const parsedBg = parseCssColor(node.style.backgroundColor);
        if (parsedBg && parsedBg.a > 0) {
          const nodeOpacity = Number.parseFloat(node.style.opacity);
          const layerAlpha = parsedBg.a * (Number.isNaN(nodeOpacity) ? 1 : nodeOpacity);
          bg = compositeOver({ r: parsedBg.r, g: parsedBg.g, b: parsedBg.b, a: layerAlpha }, bg);
        }
      }

      const parsedFg = parseCssColor(leafStyle.color);
      if (!parsedFg) continue;
      const fg = compositeOver(
        {
          r: parsedFg.r,
          g: parsedFg.g,
          b: parsedFg.b,
          a: parsedFg.a * effectiveOpacity,
        },
        bg,
      );

      const fontSize = Number.parseFloat(leafStyle.fontSize) || 16;
      const fontWeight = Number.parseInt(leafStyle.fontWeight, 10) || 400;
      const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const minRatio = isLargeText ? 3.0 : 4.5;
      const ratio = contrastRatio(fg, bg);

      if (ratio + 0.02 < minRatio) {
        violations.push({
          tag: el.tagName.toLowerCase(),
          textPreview: (el.textContent ?? '').trim().slice(0, 60),
          ratio: Number(ratio.toFixed(2)),
          minRatio,
          fg: formatRgb(fg),
          bg: formatRgb(bg),
        });
      }
    }

    return violations;
  });
}

async function auditSingleElementContrast(locator: Locator): Promise<{ ratio: number; minRatio: number } | null> {
  return locator.evaluate((el) => {
    type Rgb = { r: number; g: number; b: number };
    type Rgba = { r: number; g: number; b: number; a: number };

    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    const parseCssColor = (raw: string): Rgba => {
      if (raw.trim().toLowerCase() === 'transparent') {
        return { r: 0, g: 0, b: 0, a: 0 };
      }
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = raw;
      ctx.fillRect(0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      return {
        r: data[0] ?? 0,
        g: data[1] ?? 0,
        b: data[2] ?? 0,
        a: (data[3] ?? 0) / 255,
      };
    };

    const compositeOver = (fg: Rgba, bg: Rgb): Rgb => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
    });

    const linearize = (channel: number): number => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };

    const luminance = (rgb: Rgb): number =>
      0.2126 * linearize(rgb.r) + 0.7152 * linearize(rgb.g) + 0.0722 * linearize(rgb.b);

    const chain: Element[] = [];
    let current: Element | null = el;
    while (current) {
      chain.push(current);
      current = current.parentElement;
    }
    chain.reverse();

    let bg: Rgb = { r: 255, g: 255, b: 255 };
    let effectiveOpacity = 1;
    for (const node of chain) {
      const st = getComputedStyle(node);
      const op = Number.parseFloat(st.opacity);
      const nodeOpacity = Number.isNaN(op) ? 1 : op;
      effectiveOpacity *= nodeOpacity;
      const parsedBg = parseCssColor(st.backgroundColor);
      if (parsedBg.a > 0) {
        bg = compositeOver(
          { r: parsedBg.r, g: parsedBg.g, b: parsedBg.b, a: parsedBg.a * nodeOpacity },
          bg,
        );
      }
    }

    const leafStyle = getComputedStyle(el);
    const parsedFg = parseCssColor(leafStyle.color);
    const fg = compositeOver(
      { r: parsedFg.r, g: parsedFg.g, b: parsedFg.b, a: parsedFg.a * effectiveOpacity },
      bg,
    );

    const l1 = luminance(fg);
    const l2 = luminance(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    const fontSize = Number.parseFloat(leafStyle.fontSize) || 16;
    const fontWeight = Number.parseInt(leafStyle.fontWeight, 10) || 400;
    const minRatio = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700) ? 3.0 : 4.5;

    return { ratio: Number(ratio.toFixed(2)), minRatio };
  });
}

async function getMobileMenuToggle(page: Page): Promise<Locator> {
  return page
    .locator('header button[aria-expanded]')
    .or(page.locator('header').getByRole('button', { name: /menu|navigation|open|close/i }))
    .first();
}

async function getMobileMenuContainer(page: Page, toggle: Locator): Promise<Locator> {
  const controlsId = await toggle.getAttribute('aria-controls');
  if (controlsId) {
    const controlled = page.locator(`#${controlsId}`);
    if ((await controlled.count()) > 0) {
      return controlled.first();
    }
  }
  return page.locator('header, [role="dialog"]');
}

async function assertR4ComplianceOnCurrentPage(page: Page, route: string): Promise<void> {
  const audit = await page.evaluate(() => {
    const bodyText = document.body.innerText;
    const headerText = document.querySelector('header')?.innerText ?? '';
    const footerText = document.querySelector('footer')?.innerText ?? '';
    const metaDesc =
      document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
    const h1Text = document.querySelector('main h1')?.textContent ?? '';
    const headingTexts = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
      (el) => el.textContent?.trim() ?? '',
    );
    const navTexts = Array.from(document.querySelectorAll('header a, nav a, footer a')).map(
      (el) => ({
        text: el.textContent?.trim() ?? '',
        href: el.getAttribute('href') ?? '',
      }),
    );
    const actionTexts = Array.from(document.querySelectorAll('a, button')).map((el) => ({
      text: el.textContent?.trim() ?? '',
      ariaLabel: el.getAttribute('aria-label') ?? '',
      href: el.getAttribute('href') ?? '',
      hasDownload: el.hasAttribute('download'),
    }));
    const images = Array.from(document.querySelectorAll('img')).map((img) => ({
      src: img.getAttribute('src') ?? '',
      alt: img.getAttribute('alt') ?? '',
    }));

    return {
      bodyText,
      headerText,
      footerText,
      metaDesc,
      h1Text,
      headingTexts,
      navTexts,
      actionTexts,
      images,
    };
  });

  // T2-06: Prohibited specialisations & non-Phase-1 sections
  expect(audit.bodyText, `${route}: Cybersecurity forbidden`).not.toMatch(/\bcyber[-\s]?security\b/i);
  expect(audit.headerText, `${route}: Security in header forbidden`).not.toMatch(/\bsecurity\b/i);
  expect(audit.footerText, `${route}: Security in footer forbidden`).not.toMatch(/\bsecurity\b/i);
  expect(audit.metaDesc, `${route}: Security in meta description forbidden`).not.toMatch(
    /\bsecurity\b/i,
  );
  expect(audit.h1Text, `${route}: Security in hero h1 forbidden`).not.toMatch(/\bsecurity\b/i);
  expect(audit.bodyText, `${route}: Security paired as domain/specialisation forbidden`).not.toMatch(
    /(?:IoT|Cloud|Embedded(?:\s+Systems)?|Edge\s*AI|TinyML)[^.\n]{0,30}\bSecurity\b/i,
  );
  expect(audit.bodyText, `${route}: Security listed as specialisation forbidden`).not.toMatch(
    /\bSecurity\s*(?:&|and|,|\/|·)\s*(?:IoT|Cloud|Embedded|Edge\s*AI|TinyML)\b/i,
  );
  expect(audit.bodyText, `${route}: Security specialisation claim forbidden`).not.toMatch(
    /\bSecurity\s+(?:specialisation|specialization|domain|track|aspirant|engineer)\b/i,
  );
  for (const heading of audit.headingTexts) {
    expect(heading, `${route}: Security heading forbidden`).not.toMatch(/\bsecurity\b/i);
  }

  expect(audit.bodyText, `${route}: PCB Design forbidden`).not.toMatch(/\bPCB\b/i);
  expect(audit.bodyText, `${route}: Hardware Development forbidden`).not.toMatch(
    /\bHardware\s+Development\b/i,
  );
  expect(audit.bodyText, `${route}: Robotics forbidden`).not.toMatch(/\brobotics\b/i);
  expect(audit.bodyText, `${route}: Automation forbidden (automated allowed)`).not.toMatch(
    /\bautomation\b/i,
  );
  expect(audit.bodyText, `${route}: CAD and 3D Modelling forbidden`).not.toMatch(
    /\bCAD\s*(and|&)\s*3D\s*Modell?ing\b/i,
  );
  expect(audit.bodyText, `${route}: 3D Modelling forbidden`).not.toMatch(/\b3D\s*Modell?ing\b/i);
  expect(audit.headerText, `${route}: CAD/SOLIDWORKS forbidden in header`).not.toMatch(
    /\b(CAD|SOLIDWORKS)\b/i,
  );
  expect(audit.footerText, `${route}: CAD/SOLIDWORKS forbidden in footer`).not.toMatch(
    /\b(CAD|SOLIDWORKS)\b/i,
  );
  expect(audit.h1Text, `${route}: CAD/SOLIDWORKS forbidden in h1`).not.toMatch(
    /\b(CAD|SOLIDWORKS)\b/i,
  );

  for (const heading of audit.headingTexts) {
    expect(heading, `${route}: Leadership/Blog/Insights heading forbidden`).not.toMatch(
      /\b(leadership|blog|insights)\b/i,
    );
    if (/technical\s+direction|capabilities/i.test(heading)) {
      expect(heading).not.toMatch(/\b(CAD|SOLIDWORKS)\b/i);
    }
  }
  for (const navItem of audit.navTexts) {
    expect(navItem.text, `${route}: Blog/Insights/Leadership nav link forbidden`).not.toMatch(
      /\b(leadership|blog|insights)\b/i,
    );
    expect(navItem.href, `${route}: Blog/Insights route forbidden`).not.toMatch(
      /\/(blog|insights|leadership)\b/i,
    );
  }

  expect(audit.bodyText, `${route}: Experience inflation forbidden`).not.toMatch(
    /\b(senior|staff|principal|lead)\s+(software|embedded|cloud|hardware)?\s*engineer\b/i,
  );
  expect(audit.bodyText, `${route}: Years of experience inflation forbidden`).not.toMatch(
    /\b\d+\+?\s+years\s+of\s+(professional|industry)?\s*experience\b/i,
  );

  // T2-07: Phase 6 strict document download policy & zero stale placeholders
  const ALLOWED_DOWNLOAD_HREFS = new Set([
    '/documents/RONALD%20REX%20RESUME.pdf',
    '/documents/RONALD%20REX%20CV.pdf',
  ]);
  for (const action of audit.actionTexts) {
    if (action.hasDownload) {
      expect(
        ALLOWED_DOWNLOAD_HREFS.has(action.href),
        `${route}: Unauthorized download attribute on href "${action.href}" (only Resume and CV allowed)`,
      ).toBe(true);
    }
    if (/\/certificates\//i.test(action.href)) {
      expect(action.hasDownload, `${route}: Certificate PDF must never carry download attribute`).toBe(false);
    }
    if (route !== '/') {
      expect(action.href, `${route}: CV download forbidden outside /#credentials`).not.toMatch(/RONALD%20REX%20CV\.pdf/i);
    }
  }
  expect(audit.bodyText, `${route}: Resume/CV placeholder text forbidden`).not.toMatch(
    /(Pending Upload|Awaiting public-safe PDF|Updated public-safe Resume PDF|Updated CV PDF)/i,
  );

  // T2-08: Zero excluded private data (CGPA, phone, profile photo, IETE card/ID)
  expect(audit.bodyText, `${route}: CGPA forbidden`).not.toMatch(/\bCGPA\b/i);
  expect(audit.bodyText, `${route}: Private phone fragment forbidden`).not.toMatch(/89398/);
  expect(audit.bodyText, `${route}: Indian mobile number pattern forbidden`).not.toMatch(
    /\b(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/,
  );
  for (const action of audit.actionTexts) {
    expect(action.href, `${route}: tel: link forbidden`).not.toMatch(/^tel:/i);
  }
  for (const img of audit.images) {
    if (
      img.src.endsWith('/images/brand/portfolio-initial-avatar.png') ||
      img.src.endsWith('/images/brand/portfolio-favicon.png')
    ) {
      continue;
    }
    const combined = `${img.src} ${img.alt}`;
    expect(combined, `${route}: Profile photo or IETE card image forbidden`).not.toMatch(
      /\b(ronald|profile|photo|avatar|iete|membership\s*card)\b/i,
    );
  }
  expect(audit.bodyText, `${route}: IETE membership number forbidden`).not.toMatch(
    /\b(membership\s*(no\.?|number|id)\s*[:#]\s*[A-Z0-9-]+)/i,
  );
  expect(audit.bodyText, `${route}: IETE numeric ID forbidden`).not.toMatch(
    /IETE[^\n]{0,40}\b\d{5,}\b/i,
  );
}

test.describe('Tier 1 — Core Feature Coverage (R1–R4)', () => {
  test('T1-01: All Phase 1 routes, internal links, and sitemap resolve HTTP 200 with zero runtime errors', async ({
    page,
  }) => {
    const telemetry = attachRuntimeTelemetry(page);

    for (const route of ALL_HTML_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status(), `HTTP 200 expected for ${route}`).toBe(200);
      await expect(page.locator('main')).toBeVisible();
    }

    // Verify sitemap.xml resolves 200 and includes / and all 4 case studies
    const sitemapResponse = await page.request.get('/sitemap.xml');
    expect(sitemapResponse.status()).toBe(200);
    const sitemapText = await sitemapResponse.text();
    for (const route of ALL_HTML_ROUTES) {
      const escapedRoute = route === '/' ? '<loc>[^<]+/</loc>' : `${route}/?</loc>`;
      expect(sitemapText, `sitemap.xml missing ${route}`).toMatch(new RegExp(escapedRoute));
    }

    // Crawl all same-origin links on `/` without touching third-party external URLs
    await page.goto('/', { waitUntil: 'load' });
    const homeLinks = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]')).map((el) => el.getAttribute('href') ?? ''),
    );

    const internalPaths = new Set<string>();
    const hashIds = new Set<string>();
    for (const rawHref of homeLinks) {
      const href = rawHref.trim();
      if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) continue;

      if (href.startsWith('#')) {
        if (href.length > 1) hashIds.add(href.slice(1));
        continue;
      }

      if (href.startsWith('/') || href.startsWith('http://127.0.0.1:4321')) {
        const parsed = new URL(href, 'http://127.0.0.1:4321');
        internalPaths.add(parsed.pathname);
        if (parsed.pathname === '/' && parsed.hash.length > 1) {
          hashIds.add(parsed.hash.slice(1));
        }
        continue;
      }

      expect(href, `External href must be https:// or verified SkillRack (${href})`).toMatch(
        /^(https:\/\/|http:\/\/www\.skillrack\.com\/)/i,
      );
    }

    for (const internalPath of internalPaths) {
      const res = await page.request.get(internalPath);
      expect(res.status(), `Internal link ${internalPath} should return 200`).toBe(200);
    }

    for (const id of hashIds) {
      const targetExists = await page.evaluate((targetId) => Boolean(document.getElementById(targetId)), id);
      expect(targetExists, `Hash target #${id} must exist on /`).toBe(true);
    }

    assertCleanTelemetry(telemetry, 'T1-01');
  });

  test('T1-02: Global navigation preserves 4 primary anchor links, brand identity, and active indicator', async ({
    page,
  }) => {
    const routesToCheck = [
      { route: '/', activeHref: '/#home' },
      { route: '/projects/sih26025', activeHref: '/#projects' },
    ] as const;

    for (const item of routesToCheck) {
      await page.goto(item.route, { waitUntil: 'load' });
      const header = page.locator('header');
      await expect(header).toBeVisible();

      const brandLink = header.locator('a[href="/#home"]').first();
      await expect(brandLink).toBeVisible();
      await expect(brandLink.locator('img[src="/images/brand/portfolio-favicon.png"]')).toBeVisible();
      const headerText = await header.innerText();
      expect(headerText).toContain('RONALD REX C H');
      expect(headerText).toContain('Open to Internships');

      const primaryLinks = page.locator('header nav a[href^="/#"]:not([download])');
      await expect(primaryLinks).toHaveCount(4);

      const hrefs = await primaryLinks.evaluateAll((els) =>
        els.map((el) => el.getAttribute('href') ?? ''),
      );
      expect(hrefs).toEqual(['/#home', '/#about', '/#projects', '/#credentials']);

      // Resume button was intentionally removed from the top nav bar (moved to Hero modal)
      await expect(page.locator('header nav a[download]')).toHaveCount(0);

      const activeLink = page.locator(`header nav a[href="${item.activeHref}"]`);
      await expect(activeLink).toHaveAttribute('aria-current', 'location');
    }
  });

  test('T1-03: Light-theme-only visual system and design-system typography', async ({ page }) => {
    const externalFontRequests: string[] = [];
    page.on('request', (req: Request) => {
      const url = req.url();
      if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(url)) {
        externalFontRequests.push(url);
      }
    });

    for (const route of PRIMARY_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });

      const themeControls = page
        .getByRole('button', { name: /dark\s*mode|light\s*mode|theme\s*toggle|switch\s*theme/i })
        .or(page.locator('input[type="checkbox"][aria-label*="theme" i]'));
      await expect(themeControls).toHaveCount(0);

      const visualAudit = await page.evaluate(() => {
        const htmlEl = document.documentElement;
        const hasDarkAttr =
          htmlEl.classList.contains('dark') ||
          htmlEl.getAttribute('data-theme')?.toLowerCase() === 'dark';

        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        let bodyLuminance = 1;
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, 1, 1);
          ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
          ctx.fillRect(0, 0, 1, 1);
          const data = ctx.getImageData(0, 0, 1, 1).data;
          const lin = (v: number): number => {
            const c = v / 255;
            return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
          };
          bodyLuminance =
            0.2126 * lin(data[0] ?? 255) +
            0.7152 * lin(data[1] ?? 255) +
            0.0722 * lin(data[2] ?? 255);
        }

        const bodyFont = getComputedStyle(document.body).fontFamily;
        const h1 = document.querySelector('main h1');
        const h1Font = h1 ? getComputedStyle(h1).fontFamily : '';
        const monoCandidates = Array.from(document.querySelectorAll('code, kbd, pre, [class*="mono"]'));
        const monoFonts = monoCandidates.map((el) => getComputedStyle(el).fontFamily);

        return { hasDarkAttr, bodyLuminance, bodyFont, h1Font, monoFonts };
      });

      expect(visualAudit.hasDarkAttr, `${route}: dark mode attribute/class forbidden`).toBe(false);
      expect(visualAudit.bodyLuminance, `${route}: body luminance must reflect light theme`).toBeGreaterThan(
        0.65,
      );
      expect(visualAudit.bodyFont, `${route}: Plus Jakarta Sans required on body`).toMatch(
        /Plus Jakarta Sans Variable/i,
      );
      expect(visualAudit.h1Font, `${route}: Newsreader required on main h1`).toMatch(
        /Newsreader Variable/i,
      );
      if (visualAudit.monoFonts.length > 0) {
        expect(
          visualAudit.monoFonts.every((font) => /JetBrains Mono Variable/i.test(font)),
          `${route}: JetBrains Mono expected on monospace utility elements`,
        ).toBe(true);
      }
    }

    expect(externalFontRequests, 'Zero Google Fonts external requests').toEqual([]);
  });

  test('T1-04: Semantic landmarks, single h1, canonical/JSON-LD, and logical heading hierarchy', async ({
    page,
  }) => {
    for (const route of ALL_HTML_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });

      await expect(page.locator('html')).toHaveAttribute('lang', /^en/i);
      await expect(page.locator('header')).toHaveCount(1);
      await expect(page.locator('header')).toBeVisible();
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('footer')).toHaveCount(1);
      await expect(page.locator('footer')).toBeVisible();
      expect(await page.locator('nav').count(), `${route}: nav landmark required`).toBeGreaterThanOrEqual(
        1,
      );

      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);

      const skippedHeadings = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).filter(
          (el) => {
            const st = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            return st.display !== 'none' && st.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
          },
        );
        const levels = headings.map((el) => Number.parseInt(el.tagName.slice(1), 10));
        const errors: string[] = [];
        for (let i = 1; i < levels.length; i += 1) {
          const prev = levels[i - 1] ?? 1;
          const curr = levels[i] ?? 1;
          if (curr > prev + 1) {
            errors.push(`h${prev} -> h${curr} (${headings[i]?.textContent?.trim() ?? ''})`);
          }
        }
        return errors;
      });

      expect(skippedHeadings, `${route}: heading hierarchy must not skip levels`).toEqual([]);
    }
  });

  test('T1-05: Homepage R3 hero, CTAs, 4 AWS certifications, and interconnected technical direction', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    await settleScrollReveals(page);

    const main = page.locator('main');
    const mainText = await main.innerText();

    expect(mainText).toContain('RONALD REX C H');
    expect(mainText).toMatch(/Electronics\s*(&|and)\s*Communication Engineering/i);
    expect(mainText).toMatch(/Embedded Systems/i);
    expect(mainText).toMatch(/Cloud/i);
    expect(mainText).toMatch(/IoT/i);
    expect(mainText).toMatch(/Edge AI/i);
    expect(mainText).toMatch(/TinyML/i);
    expect(mainText).toMatch(/exploring|Next:/i);

    // Avoid generic cliches specified in R3
    expect(mainText).not.toMatch(/Passionate about technology/i);
    expect(mainText).not.toMatch(/Turning ideas into reality/i);

    // Hero/homepage anchor CTAs to #projects and #about
    await expect(main.locator('a[href="#projects"]').first()).toBeVisible();
    await expect(main.locator('a[href="#about"]').first()).toBeVisible();

    // All 4 AWS certifications & Aug(ust) 2026
    for (const cert of AWS_CERT_CASES) {
      expect(mainText, `Homepage missing ${cert.name}`).toMatch(cert.pattern);
    }
    expect(mainText).toMatch(/Aug(?:ust)?\s*2026/i);
  });

  test('T1-06: Homepage R3 featured projects, education, verified achievements, and closing contact', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    await settleScrollReveals(page);

    const main = page.locator('main');
    const mainText = await main.innerText();

    // 4 Shortlisted projects + detail route links
    for (const project of PROJECT_SPECS) {
      expect(mainText, `Homepage missing ${project.title}`).toMatch(project.shortNamePattern);
      const link = main.locator(`a[href="/projects/${project.slug}"]`).first();
      await expect(link, `Homepage missing link to /projects/${project.slug}`).toBeVisible();
    }

    // Education snapshot
    expect(mainText).toContain('S.A. Engineering College (Autonomous)');
    expect(mainText).toMatch(/May\s*2028/i);

    // Verified achievements & TANCAM internship
    expect(mainText).toMatch(/TANCAM|Tamil Nadu Centre of Excellence for Advanced Manufacturing/i);
    expect(mainText).toMatch(/May\s*2026/i);
    expect(mainText).toMatch(/SOLIDWORKS\s*CAD/i);
    expect(mainText).toMatch(/AI Jailbreak/i);
    expect(mainText).toMatch(/Winner/i);
    expect(mainText).toMatch(/TECHNOZAREE'?26/i);
    expect(mainText).toMatch(/Mar(?:ch)?\s*2026/i);
    expect(mainText).toMatch(/BIS World Standards Day 2026/i);
    expect(mainText).toMatch(/Runner-up/i);
    expect(mainText).toMatch(/QUARTZSENTRY/i);
    expect(mainText).toMatch(/Oct(?:ober)?\s*2026/i);

    // Closing #contact (Direct Email intentionally omitted) & footer email + LinkedIn
    const contactSection = page.locator('#contact');
    await expect(contactSection).toBeVisible();
    await expect(contactSection.locator('a[href="mailto:ronaldrexch@gmail.com"]')).toHaveCount(0);
    await expect(
      contactSection.locator('a[href="https://www.linkedin.com/in/ron-rex"]').first(),
    ).toBeVisible();
    await expect(
      contactSection.locator('a[href="https://github.com/RONALD-REX-7"]').first(),
    ).toBeVisible();

    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    await expect(footer.locator('a[href="mailto:ronaldrexch@gmail.com"]').first()).toBeVisible();
    await expect(footer.locator('a[href="https://www.linkedin.com/in/ron-rex"]').first()).toBeVisible();
  });

  test('T1-07: Preserved project detail routes and credentials external verification links', async ({
    page,
  }) => {
    for (const project of PROJECT_SPECS) {
      const response = await page.goto(`/projects/${project.slug}`, { waitUntil: 'load' });
      expect(response?.status()).toBe(200);

      const h1Text = await page.locator('main h1').innerText();
      expect(h1Text).toContain(project.title);

      const mainText = await page.locator('main').innerText();
      expect(mainText).toMatch(project.maturityPattern);

      await expect(page.locator(`main a[href="${project.repoUrl}"]`).first()).toBeVisible();

      if (project.demoUrl) {
        await expect(
          page.locator(`main a[href^="${project.demoUrl.replace(/\/$/, '')}"]`).first(),
        ).toBeVisible();
      } else {
        await expect(page.getByRole('link', { name: /live demonstrator|live demo/i })).toHaveCount(0);
      }
    }

    const credResponse = await page.goto('/#credentials', { waitUntil: 'load' });
    expect(credResponse?.status()).toBe(200);

    for (const cert of AWS_CERT_CASES) {
      const credLink = page.locator(`main a[href="${cert.credlyUrl}"]`).first();
      await expect(credLink, `Missing Credly link for ${cert.name}`).toBeVisible();
      await expect(credLink).toHaveAttribute('target', '_blank');
      const rel = await credLink.getAttribute('rel');
      expect(rel ?? '').toMatch(/\bnoopener\b/i);
    }
  });
});

test.describe('Tier 2 — Boundary, Contrast, Reduced-Motion & R4 Negative Guards', () => {
  test('T2-01: Zero horizontal overflow across HTML routes and 5 viewports', async ({ page }) => {
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();

    for (const route of ALL_HTML_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        overflow.scrollWidth,
        `${route} @ ${viewport?.width}x${viewport?.height} overflows horizontally`,
      ).toBeLessThanOrEqual(overflow.clientWidth);
    }

    if (viewport && viewport.width < 768) {
      await page.goto('/', { waitUntil: 'load' });
      const toggle = await getMobileMenuToggle(page);
      await expect(toggle).toBeVisible();
      await toggle.click();
      const drawerOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      );
      expect(drawerOverflow, 'Open mobile drawer must not cause horizontal overflow').toBe(true);
    }
  });

  test('T2-02: Programmatic WCAG 2.2 AA contrast audit (static + hover/focus states)', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    test.skip(
      !viewport || (viewport.width !== 1440 && viewport.width !== 390),
      'WCAG AA full DOM contrast audit runs on desktop-1440 and mobile-390',
    );

    for (const route of PRIMARY_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });
      await settleScrollReveals(page);

      const violations = await auditContrastOnPage(page);
      expect(violations, `${route}: WCAG AA contrast violations detected`).toEqual([]);
    }

    // Hover & focus contrast checks on primary interactive links and submit button
    await page.goto('/', { waitUntil: 'load' });
    const primaryCta = page.locator('main a[href="#projects"]').first();
    await primaryCta.scrollIntoViewIfNeeded();
    await primaryCta.hover();
    const hoveredCtaContrast = await auditSingleElementContrast(primaryCta);
    expect(hoveredCtaContrast).not.toBeNull();
    if (hoveredCtaContrast) {
      expect(hoveredCtaContrast.ratio).toBeGreaterThanOrEqual(hoveredCtaContrast.minRatio);
    }

    if (viewport && viewport.width >= 768) {
      const navLink = page.locator('header nav a[href="/#about"]').first();
      await navLink.hover();
      const hoveredNavContrast = await auditSingleElementContrast(navLink);
      expect(hoveredNavContrast).not.toBeNull();
      if (hoveredNavContrast) {
        expect(hoveredNavContrast.ratio).toBeGreaterThanOrEqual(hoveredNavContrast.minRatio);
      }
    }

    const submitBtn = page.locator('#contact button[type="submit"]').first();
    await submitBtn.scrollIntoViewIfNeeded();
    await submitBtn.hover();
    const hoveredSubmitContrast = await auditSingleElementContrast(submitBtn);
    expect(hoveredSubmitContrast).not.toBeNull();
    if (hoveredSubmitContrast) {
      expect(hoveredSubmitContrast.ratio).toBeGreaterThanOrEqual(hoveredSubmitContrast.minRatio);
    }

    await submitBtn.focus();
    const focusedSubmitContrast = await auditSingleElementContrast(submitBtn);
    expect(focusedSubmitContrast).not.toBeNull();
    if (focusedSubmitContrast) {
      expect(focusedSubmitContrast.ratio).toBeGreaterThanOrEqual(focusedSubmitContrast.minRatio);
    }
  });

  test('T2-03: prefers-reduced-motion: reduce and mobile <768px hero visual fallback', async ({
    page,
  }) => {
    const telemetry = attachRuntimeTelemetry(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'load' });

    const matchesReduced = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    expect(matchesReduced).toBe(true);

    const heroAvatar = page.locator('#hero-initial-avatar').first();
    await expect(heroAvatar).toBeVisible();
    const box = await heroAvatar.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.width).toBeGreaterThan(100);
      expect(box.height).toBeGreaterThan(100);
    }

    const transitionDurationSec = await page.locator('main a[href="#projects"]').first().evaluate((el) => {
      const raw = getComputedStyle(el).transitionDuration;
      if (raw.endsWith('ms')) return Number.parseFloat(raw) / 1000;
      if (raw.endsWith('s')) return Number.parseFloat(raw);
      return 0;
    });
    expect(transitionDurationSec).toBeLessThanOrEqual(0.01);

    const viewport = page.viewportSize();
    if (viewport && viewport.width < 768) {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto('/', { waitUntil: 'load' });
      const mobileAvatar = page.locator('#hero-signature-sculpture, #hero-initial-avatar').first();
      await expect(mobileAvatar).toBeVisible();
      const mobileBox = await mobileAvatar.boundingBox();
      expect(mobileBox).not.toBeNull();
      if (mobileBox) {
        expect(mobileBox.width).toBeGreaterThan(100);
        expect(mobileBox.height).toBeGreaterThan(100);
      }
    }

    assertCleanTelemetry(telemetry, 'T2-03');
  });

  test('T2-04: Keyboard navigation via skip link and visible focus indicators', async ({ page }) => {
    const viewport = page.viewportSize();
    test.skip(!viewport || viewport.width < 1024, 'Desktop keyboard Tab ring traversal runs at >=1024px');

    await page.goto('/', { waitUntil: 'load' });

    await page.keyboard.press('Tab');
    const skipLink = page.locator('a.skip-link');
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toHaveAttribute('href', '#main-content');

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);

    // Traverse interactive header/CTA controls and assert visible focus indicators
    for (let step = 0; step < 6; step += 1) {
      await page.keyboard.press('Tab');
      const focusState = await page.evaluate(() => {
        const active = document.activeElement;
        if (!active || active === document.body) return null;
        const st = getComputedStyle(active);
        const outlineWidth = Number.parseFloat(st.outlineWidth) || 0;
        const hasOutline = st.outlineStyle !== 'none' && outlineWidth >= 1;
        const hasShadow = st.boxShadow !== 'none' && st.boxShadow !== '';
        return {
          tag: active.tagName.toLowerCase(),
          text: active.textContent?.trim().slice(0, 40) ?? '',
          visibleRing: hasOutline || hasShadow,
        };
      });
      expect(focusState, `Tab step ${step + 1} should land on an interactive control`).not.toBeNull();
      if (focusState) {
        expect(
          focusState.visibleRing,
          `Focused <${focusState.tag}> ("${focusState.text}") lacks visible focus ring`,
        ).toBe(true);
      }
    }
  });

  test('T2-05: Mobile navigation drawer interaction, #contact reachability, and Escape dismissal', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    test.skip(!viewport || viewport.width >= 768, 'Mobile drawer interaction applies below 768px');

    await page.goto('/', { waitUntil: 'load' });

    const menuToggle = await getMobileMenuToggle(page);
    await expect(menuToggle).toBeVisible();
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');

    await menuToggle.click();
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');

    const drawer = await getMobileMenuContainer(page, menuToggle);
    for (const expectedPath of ['/#home', '/#about', '/#projects', '/#credentials', '#contact']) {
      const link = drawer.locator(`a[href="${expectedPath}"]`).filter({
        visible: true,
      });
      expect(
        await link.count(),
        `Opened mobile menu must reveal visible link for ${expectedPath}`,
      ).toBeGreaterThanOrEqual(1);
    }

    await page.keyboard.press('Escape');
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menuToggle).toBeFocused();

    // Re-open and navigate to #projects via mobile drawer
    await menuToggle.click();
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    const projectsDrawerLink = drawer.locator('a[href="/#projects"]').filter({ visible: true }).first();
    await projectsDrawerLink.click();

    await expect(page).toHaveURL(/\/#projects$/);
    await expect(page.locator('#projects')).toBeVisible();
    const toggleAfterNav = await getMobileMenuToggle(page);
    await expect(toggleAfterNav).toHaveAttribute('aria-expanded', 'false');
  });

  test('T2-06: R4 Negative Guard — Zero prohibited specialisations and non-Phase-1 sections', async ({
    page,
  }) => {
    const routesToScan = ALL_HTML_ROUTES;
    for (const route of routesToScan) {
      await page.goto(route, { waitUntil: 'load' });
      await settleScrollReveals(page);
      await assertR4ComplianceOnCurrentPage(page, route);
    }
  });

  test('T2-07: Strict Download Policy — Only authorized Resume/CV downloads and zero stale placeholders', async ({
    page,
  }) => {
    for (const route of PRIMARY_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });
      await settleScrollReveals(page);
      await assertR4ComplianceOnCurrentPage(page, route);
    }
  });

  test('T2-08: R4 Negative Guard — Zero excluded private data across all 8 HTML routes', async ({
    page,
  }) => {
    for (const route of ALL_HTML_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });
      await assertR4ComplianceOnCurrentPage(page, route);
    }
  });

  test('T2-09: R3/R4 Closing Contact and Footer external link scope guard', async ({ page }) => {
    for (const route of PRIMARY_ROUTES) {
      await page.goto(route, { waitUntil: 'load' });

      const contactAndFooterHrefs = await page.evaluate(() => {
        const collect = (selector: string): string[] =>
          Array.from(document.querySelectorAll(selector))
            .map((el) => el.getAttribute('href') ?? '')
            .filter((href) => /^https?:|^mailto:/i.test(href));
        return {
          footer: collect('footer a[href]'),
          contact: collect('#contact a[href]'),
        };
      });

      const normalizedFooter = contactAndFooterHrefs.footer.map(normalizeHref);
      const normalizedContact = contactAndFooterHrefs.contact.map(normalizeHref);

      expect(normalizedFooter, `${route}: footer must include email`).toContain(
        'mailto:ronaldrexch@gmail.com',
      );
      expect(normalizedFooter, `${route}: footer must include LinkedIn`).toContain(
        'https://www.linkedin.com/in/ron-rex',
      );
      expect(normalizedContact, `${route}: #contact must omit direct mailto link`).not.toContain(
        'mailto:ronaldrexch@gmail.com',
      );
      expect(normalizedContact, `${route}: #contact must include LinkedIn`).toContain(
        'https://www.linkedin.com/in/ron-rex',
      );
      expect(normalizedContact, `${route}: #contact must include GitHub`).toContain(
        'https://github.com/RONALD-REX-7',
      );

      for (const href of [...normalizedFooter, ...normalizedContact]) {
        expect(
          ALLOWED_CONTACT_HREFS.has(href),
          `${route}: Unexpected external link "${href}" in footer/#contact (only email + LinkedIn allowed)`,
        ).toBe(true);
      }
    }
  });
});

test.describe('Tier 3 — Cross-Feature Combinations', () => {
  test('T3-01: Homepage CTA -> #projects -> QUARTZSENTRY detail -> Evidence boundary -> Back to Projects', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    test.skip(
      !viewport || (viewport.width !== 1440 && viewport.width !== 390),
      'Pairwise project journey runs on desktop-1440 and mobile-390',
    );
    const telemetry = attachRuntimeTelemetry(page);

    await page.goto('/', { waitUntil: 'load' });
    await page.locator('main a[href="#projects"]').first().click();
    await expect(page).toHaveURL(/\/#projects$/);

    await page.locator('main a[href="/projects/quartzsentry"]').first().click();
    await expect(page).toHaveURL(/\/projects\/quartzsentry\/?$/);
    await expect(page.locator('main h1')).toContainText('QUARTZSENTRY');

    const detailText = await page.locator('main').innerText();
    expect(detailText).toMatch(/Evidence\s*(&|and)\s*Reality Boundary/i);
    expect(detailText).toMatch(/BIS World Standards Day 2026/i);
    await expect(
      page.locator('main a[href="https://github.com/RONALD-REX-7/QUARTZSENTRY"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('main a[href^="https://quartzsentry-prototype.vercel.app"]').first(),
    ).toBeVisible();

    await page.locator('main a[href="/#projects"]').first().click();
    await expect(page).toHaveURL(/\/#projects$/);

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
    assertCleanTelemetry(telemetry, 'T3-01');
  });

  test('T3-02: Mobile reduced-motion + drawer -> #contact jump + hydrated form validation', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    test.skip(
      !viewport || viewport.width !== 390,
      'Mobile reduced-motion + drawer + contact validation combo runs on mobile-390',
    );
    const telemetry = attachRuntimeTelemetry(page);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'load' });

    await expect(page.locator('#hero-initial-avatar').first()).toBeVisible();

    const menuToggle = await getMobileMenuToggle(page);
    await expect(menuToggle).toBeVisible();
    await menuToggle.click();

    const drawer = await getMobileMenuContainer(page, menuToggle);
    const contactLink = drawer
      .locator('a[href="#contact"], a[href="/#contact"]')
      .filter({ visible: true })
      .first();
    await contactLink.click();

    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#contact')).toBeInViewport();

    const hydratedForm = page.locator('form[data-hydrated="true"]');
    await expect(hydratedForm).toBeVisible();
    await hydratedForm.locator('input[name="name"]').fill('QA Reviewer');
    await hydratedForm.locator('input[name="email"]').fill('invalid-email');
    await hydratedForm.getByRole('button', { name: /send message/i }).click();

    await expect(hydratedForm.getByRole('alert')).toContainText(/valid email/i);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
    assertCleanTelemetry(telemetry, 'T3-02');
  });

  test('T3-03: About anchor -> Education/TANCAM/Profiles -> Credentials Credly + contrast + R4', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    test.skip(
      !viewport || (viewport.width !== 1024 && viewport.width !== 768),
      'About + Credentials cross-feature audit runs on laptop-1024 and tablet-768',
    );
    const telemetry = attachRuntimeTelemetry(page);

    await page.goto('/', { waitUntil: 'load' });
    await page.locator('main a[href="#about"]').first().click();
    await expect(page).toHaveURL(/\/#about$/);

    const aboutText = await page.locator('main').innerText();
    expect(aboutText).toContain('May 2028');
    expect(aboutText).toContain('ECHO VISION');
    expect(aboutText).toMatch(/SOLIDWORKS\s*CAD/i);

    for (const profileUrl of [
      'https://www.linkedin.com/in/ron-rex',
      'https://github.com/RONALD-REX-7',
      'https://x.com/RONALDREXCH',
      'https://www.credly.com/users/ronaldrex',
      'http://www.skillrack.com/profile/540874/67b541ed6b50db634aa2f9e1d7a420fc284203a8',
      'https://skillsprofile.skillbuilder.aws/user/ron',
      'https://builder.aws.com/community/ronaldrex',
    ]) {
      await expect(page.locator(`main a[href="${profileUrl}"]`).first()).toBeVisible();
    }

    await page.locator('header nav a[href="/#credentials"]').first().click();
    await expect(page).toHaveURL(/\/#credentials$/);

    for (const cert of AWS_CERT_CASES) {
      await expect(page.locator(`main a[href="${cert.credlyUrl}"]`).first()).toBeVisible();
    }

    await settleScrollReveals(page);
    await assertR4ComplianceOnCurrentPage(page, '/');
    const contrastViolations = await auditContrastOnPage(page);
    expect(contrastViolations).toEqual([]);
    assertCleanTelemetry(telemetry, 'T3-03');
  });

  test('T3-04: Header #contact anchor works cleanly from non-home routes', async ({ page }) => {
    const viewport = page.viewportSize();
    test.skip(!viewport || viewport.width < 768, 'Desktop/tablet header #contact test runs at >=768px');

    for (const route of ['/projects/sih26025', '/projects/lumaguard'] as const) {
      await page.goto(route, { waitUntil: 'load' });
      const headerContact = page.locator('header a[href$="#contact"]').first();
      await expect(headerContact).toBeVisible();
      await headerContact.click();

      await expect(page).toHaveURL(new RegExp(`${route}#contact$`));
      await expect(page.locator('#contact')).toBeInViewport();
      await expect(page.locator('#contact a[href="https://github.com/RONALD-REX-7"]').first()).toBeVisible();
      await expect(
        page.locator('#contact a[href="https://www.linkedin.com/in/ron-rex"]').first(),
      ).toBeVisible();

      const nameInput = page.locator('#contact input[name="name"]');
      await nameInput.focus();
      await expect(nameInput).toBeFocused();
    }
  });
});

test.describe('Tier 4 — Real-World Application Scenarios', () => {
  test('T4-01: Recruiter / Engineering Reviewer complete audit journey', async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    test.skip(!viewport || viewport.width !== 1440, 'Full desktop reviewer workload runs at 1440x900');

    const telemetry = attachRuntimeTelemetry(page);

    await page.goto('/', { waitUntil: 'load' });
    await settleScrollReveals(page);
    await assertR4ComplianceOnCurrentPage(page, '/');
    expect(await auditContrastOnPage(page)).toEqual([]);

    // Verify core homepage portfolio narrative before drilling down
    const homeMainText = await page.locator('main').innerText();
    expect(homeMainText).toContain('RONALD REX C H');
    for (const cert of AWS_CERT_CASES) {
      expect(homeMainText).toMatch(cert.pattern);
    }

    // Navigate anchors on homepage
    await page.locator('header nav a[href="/#about"]').first().click();
    await expect(page).toHaveURL(/\/#about$/);
    await page.locator('header nav a[href="/#credentials"]').first().click();
    await expect(page).toHaveURL(/\/#credentials$/);

    // Drill into MINE GUARD (SIH26025)
    await page.locator('main a[href="/projects/sih26025"]').first().click();
    await expect(page).toHaveURL(/\/projects\/sih26025\/?$/);
    await expect(page.locator('main h1')).toContainText('MINE GUARD (SIH26025)');
    expect(await page.locator('main').innerText()).toMatch(/Evidence\s*(&|and)\s*Reality Boundary/i);
    await assertR4ComplianceOnCurrentPage(page, '/projects/sih26025');

    // Jump to closing #contact and validate form feedback
    await page.locator('header a[href$="#contact"]').first().click();
    await expect(page.locator('#contact')).toBeInViewport();
    const form = page.locator('form[data-hydrated="true"]');
    await expect(form).toBeVisible();
    await form.getByRole('button', { name: /send message/i }).click();
    await expect(form.getByRole('alert')).toContainText(/please enter your name/i);

    assertCleanTelemetry(telemetry, 'T4-01');
  });

  test('T4-02: Mobile visitor discovery & LumaGuard boundary + contact journey', async ({ page }) => {
    const viewport = page.viewportSize();
    test.skip(!viewport || viewport.width !== 390, 'Full mobile visitor workload runs at 390x844');

    const telemetry = attachRuntimeTelemetry(page);
    await page.goto('/', { waitUntil: 'load' });

    // Open mobile drawer and go to #projects
    let toggle = await getMobileMenuToggle(page);
    await expect(toggle).toBeVisible();
    await toggle.click();
    let drawer = await getMobileMenuContainer(page, toggle);
    await drawer.locator('a[href="/#projects"]').filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/#projects$/);

    // Open LumaGuard case study and verify Stage 4 + no fabricated demo button
    await page.locator('main a[href="/projects/lumaguard"]').first().click();
    await expect(page).toHaveURL(/\/projects\/lumaguard\/?$/);
    await expect(page.locator('main h1')).toContainText('LumaGuard');
    expect(await page.locator('main').innerText()).toMatch(/Stage\s*4:\s*Hardware Bench Tested/i);
    await expect(
      page.locator('main a[href="https://github.com/RONALD-REX-7/LumaGuard"]').first(),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /live demonstrator|live demo/i })).toHaveCount(0);

    // Open mobile drawer again and jump to #contact
    toggle = await getMobileMenuToggle(page);
    await expect(toggle).toBeVisible();
    await toggle.click();
    drawer = await getMobileMenuContainer(page, toggle);
    await drawer
      .locator('a[href="#contact"], a[href="/#contact"]')
      .filter({ visible: true })
      .first()
      .click();

    await expect(page.locator('#contact')).toBeInViewport();
    await expect(
      page.locator('#contact a[href="https://github.com/RONALD-REX-7"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('#contact a[href="https://www.linkedin.com/in/ron-rex"]').first(),
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
    assertCleanTelemetry(telemetry, 'T4-02');
  });
});
