import type { APIRoute } from 'astro';
import { PROJECTS } from '../data/projects';

export const prerender = true;

const BASE_URL = 'https://ronaldrex-portfolio.pages.dev';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const GET: APIRoute = () => {
  const lastMod = new Date().toISOString().split('T')[0];

  const entries = [
    {
      loc: `${BASE_URL}/`,
      priority: '1.0',
      changefreq: 'weekly',
      imageLoc: `${BASE_URL}/og-preview.png`,
      imageTitle: 'RONALD REX C H - ECE Engineering Portfolio',
    },
    ...PROJECTS.map((project) => {
      const img = project.media.find((m) => m.src.startsWith('/images/'));
      return {
        loc: `${BASE_URL}/projects/${project.slug}/`,
        priority: '0.8',
        changefreq: 'monthly',
        imageLoc: img ? `${BASE_URL}${img.src}` : `${BASE_URL}/og-preview.png`,
        imageTitle: `${project.title} - ${project.category}`,
      };
    }),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
    <image:image>
      <image:loc>${escapeXml(entry.imageLoc)}</image:loc>
      <image:title>${escapeXml(entry.imageTitle)}</image:title>
    </image:image>
  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
