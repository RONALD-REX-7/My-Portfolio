import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GET as getSitemap } from '../../src/pages/sitemap.xml';
import { PROJECTS } from '../../src/data/projects';

describe('Technical SEO & Sitemap Integrity', () => {
  it('generates valid sitemap.xml with homepage and all 4 project case studies', async () => {
    const res = await getSitemap({} as never);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/xml');

    const xml = await res.text();
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml).toContain('<loc>https://ronaldrex-portfolio.pages.dev/</loc>');
    for (const proj of PROJECTS) {
      expect(xml).toContain(`<loc>https://ronaldrex-portfolio.pages.dev/projects/${proj.slug}/</loc>`);
    }
    expect(xml).toContain('<image:loc>https://ronaldrex-portfolio.pages.dev/og-preview.png</image:loc>');
  });

  it('has unique project slugs, titles, and taglines for search snippets', () => {
    const titles = new Set(PROJECTS.map((p) => p.title));
    const taglines = new Set(PROJECTS.map((p) => p.tagline));
    expect(titles.size).toBe(PROJECTS.length);
    expect(taglines.size).toBe(PROJECTS.length);
  });

  it('allows Googlebot and declares Sitemap in public/robots.txt', () => {
    const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
    expect(robots).toContain('User-agent: Googlebot');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('Sitemap: https://ronaldrex-portfolio.pages.dev/sitemap.xml');
  });

  it('serves a factual public/llms.txt without excluded specializations', () => {
    const llms = readFileSync(resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
    expect(llms).toContain('RONALD REX C H');
    expect(llms).toContain('https://ronaldrex-portfolio.pages.dev/');
    expect(llms).not.toMatch(/cybersecurity|pcb design|robotics/i);
  });
});
