import { POPULAR_CITIES, POPULAR_CATEGORIES, POPULAR_SERVICES, POPULAR_COMBOS } from "@/lib/constants/seo-data";

export async function GET() {
  const baseUrl = "https://qtick.biz";
  const lastModStr = new Date().toISOString();

  // 1. City landing pages (/chennai)
  const cityUrls = POPULAR_CITIES.map((city) => `
  <url>
    <loc>${baseUrl}/${city.slug}</loc>
    <lastmod>${lastModStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join("");

  // 2. Category landing pages (/spa)
  const categoryUrls = POPULAR_CATEGORIES.map((cat) => `
  <url>
    <loc>${baseUrl}/${cat.slug}</loc>
    <lastmod>${lastModStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join("");

  // 3. Service landing pages per city (/chennai/haircut)
  const serviceUrls = POPULAR_CITIES.flatMap((city) => 
    POPULAR_SERVICES.map((svc) => `
  <url>
    <loc>${baseUrl}/${city.slug}/${svc.slug}</loc>
    <lastmod>${lastModStr}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`)
  ).join("");

  // 4. City + Category combos (/chennai/spa)
  const comboUrls = POPULAR_COMBOS.map((combo) => `
  <url>
    <loc>${baseUrl}${combo.href}</loc>
    <lastmod>${lastModStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join("");

  // 5. Best Of pages (/best-spa-in-chennai)
  const bestOfUrls = POPULAR_CITIES.flatMap((city) => 
    POPULAR_CATEGORIES.map((cat) => `
  <url>
    <loc>${baseUrl}/best-${cat.slug}-in-${city.slug}</loc>
    <lastmod>${lastModStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`)
  ).join("");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${cityUrls}
${categoryUrls}
${serviceUrls}
${comboUrls}
${bestOfUrls}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "text/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
