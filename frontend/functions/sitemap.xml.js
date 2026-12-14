const STATIC_ROUTES = [
  '/',
  '/dogs',
  '/cats',
  '/utsav',
  '/bespoke',
  '/policies/returns',
  '/policies/shipping',
  '/policies/privacy',
  '/policies/terms',
];

function buildFallbackSitemap(origin) {
  const urls = STATIC_ROUTES.map(
    (path) =>
      `  <url>\n    <loc>${origin}${path}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${path === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const origin = url.origin;
  const apiBase = (
    context.env?.VITE_API_BASE_URL || 'https://zooniq-backend.onrender.com'
  ).replace(/\/+$/, '');

  let xml = '';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${apiBase}/api/seo/sitemap.xml`, {
      signal: controller.signal,
      headers: { Accept: 'application/xml, text/xml' },
    });
    clearTimeout(timer);
    if (res.ok) {
      const text = await res.text();
      if (text.includes('<urlset')) {
        xml = text.replace(/https:\/\/(?:www\.)?zooniq\.store\//g, `${origin}/`);
      }
    }
  } catch {
    // Fallback to static routes if backend is cold-starting
  }

  if (!xml) {
    xml = buildFallbackSitemap(origin);
  }

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
