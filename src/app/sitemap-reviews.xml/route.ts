import { getDb } from "@/lib/mongo";

/**
 * DYNAMIC REVIEWS SITEMAP GENERATOR
 * ---------------------------------
 * This route dynamically generates an XML sitemap for the reviews discovery hub.
 * It ensures Google can discover the new hierarchical SEO landing pages without 
 * needing to interact with client-side filters.
 */
export async function GET(request: Request) {
  const db = await getDb();

  // 1. Individual business review pages
  const activeBusinesses = await db
    .collection("bizProfile")
    .find(
      { "reviews.0": { $exists: true } },
      { projection: { slug: 1, _id: 0 } }
    )
    .toArray();

  // 2. Fetch all unique Categories (Services) from businesses with reviews
  const categories = await db.collection("bizProfile").distinct("business.bizType", { "reviews.0": { $exists: true } });
  
  // 3. Fetch all unique Locations (Cities) from businesses with reviews
  const cities = await db.collection("bizProfile").distinct("business.city", { "reviews.0": { $exists: true } });

  const baseUrl = "https://qtick.biz";

  const serviceUrls = categories.filter(Boolean).map((cat) => {
    /**
     * XML SANITIZATION & SLUGIFICATION
     * --------------------------------
     * 1. Replaces '&' with 'and' to prevent xmlParseEntityRef errors.
     * 2. Removes non-alphanumeric characters.
     * 3. Lowercases and hyphenates for SEO URLs.
     */
    const slug = cat
      .replace(/&/g, 'and')
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase();
    
    return `
  <url>
    <loc>${baseUrl}/reviews/service/${slug}</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;
  }).join("");

  const locationUrls = cities.filter(Boolean).map((city) => {
    const slug = city.replace(/\s+/g, '-').toLowerCase();
    return `
  <url>
    <loc>${baseUrl}/reviews/location/${slug}</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;
  }).join("");

  const businessUrls = activeBusinesses.map((biz) => `
  <url>
    <loc>${baseUrl}/${biz.slug}/reviews</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join("");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/reviews</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
${serviceUrls}
${locationUrls}
${businessUrls}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "text/xml",
      // Cache for 1 hour to balance fresh discovery with server performance
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
