import type { APIRoute } from 'astro';
import { allPosts } from '../posts';

// Every page exists in Korean at the root and in English under /en/.
export const GET: APIRoute = async ({ site }) => {
  const posts = await allPosts('ko');
  const pages = [
    { path: '/', date: posts[0].data.date },
    { path: '/about/' },
    ...posts.map((post) => ({ path: `/posts/${post.id}/`, date: post.data.date })),
  ];
  const urls = pages.flatMap(({ path, date }: { path: string; date?: Date }) => {
    const ko = new URL(path, site).href;
    const en = new URL(`/en${path}`, site).href;
    return [ko, en].map((loc) => `  <url>
    <loc>${loc}</loc>${date ? `\n    <lastmod>${date.toISOString().slice(0, 10)}</lastmod>` : ''}
    <xhtml:link rel="alternate" hreflang="ko" href="${ko}" />
    <xhtml:link rel="alternate" hreflang="en" href="${en}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${ko}" />
  </url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
