import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

// Mapa webu. lastmod chybí schválně: datum sestavení by u všech stránek lhalo
// a Google bere lastmod v potaz, jen když je spolehlivé.
export const GET: APIRoute = async ({ site }) => {
  const temata = await getCollection('temata');
  const cesty = ['', ...temata.map((t) => `temata/${t.id}/`).sort(), 'o-webu/', 'kontakt/', 'soukromi/'];
  const url = cesty.map((c) => `  <url><loc>${new URL(import.meta.env.BASE_URL + c, site).href}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${url.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
