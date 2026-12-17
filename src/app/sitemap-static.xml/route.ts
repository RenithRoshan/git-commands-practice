export async function GET() {
  const baseUrl = "https://qtick.biz";
  const lastModStr = new Date().toISOString();

  const staticPages = [
    "",
    "/about",
    "/blog",
    "/reviews",
  ];

  const xmlUrls = staticPages.map((page) => `
  <url>
    <loc>${baseUrl}${page}</loc>
    <lastmod>${lastModStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`).join("");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "text/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
