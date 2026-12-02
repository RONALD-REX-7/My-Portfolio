import type { APIRoute } from 'astro';
import { PROJECTS } from '../data/projects';

export const prerender = true;

const BASE_URL = 'https://ronaldrex-portfolio.pages.dev';

export const GET: APIRoute = () => {
  const staticRoutes = [''];
  const projectRoutes = PROJECTS.map((p) => `/projects/${p.slug}/`);
  const allRoutes = [...staticRoutes, ...projectRoutes];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (route) => `  <url>
    <loc>${BASE_URL}${route || '/'}</loc>
    <changefreq>monthly</changefreq>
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
