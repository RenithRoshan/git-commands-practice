import { getDb } from "@/lib/mongo";

export async function GET(request: Request) {
  const db = await getDb();

  // Find all synced active businesses 
  const activeBusinesses = await db
    .collection("bizProfile")
    .find(
      {}, 
      { projection: { slug: 1, _id: 0, updatedOn: 1 } }
    )
    .limit(50000) // Caps strictly to enforce Google 50k constraints
    .toArray();

  const xmlUrls = activeBusinesses.map((biz) => {
    // Default to current date if updatedOn is missing
    let lastModStr = new Date().toISOString();
    if (biz.updatedOn) {
      lastModStr = new Date(biz.updatedOn).toISOString();
    }

    return `
  <url>
    <loc>https://qtick.biz/${biz.slug}</loc>
    <lastmod>${lastModStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
  }).join("");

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
