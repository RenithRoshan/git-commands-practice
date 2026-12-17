import { getDb } from "@/lib/mongo";
import Link from "next/link";
import { Star, MapPin, Store, Search } from "lucide-react";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { ReviewFilters } from "../components/ReviewFilters";
import { ReviewPagination } from "../components/ReviewPagination";
import { notFound } from "next/navigation";
import { Metadata } from "next";

/**
 * DYNAMIC CATCH-ALL REVIEWS PAGE
 * -----------------------------
 * This page serves as the global hub for business reviews. It uses Next.js [[...slug]] 
 * optional catch-all routing to handle multiple SEO landing page variations:
 * 1. /reviews (Index)
 * 2. /reviews/location/[city] (Location targets)
 * 3. /reviews/service/[category] (Service targets)
 * 4. /reviews/location/[city]/service/[category] (Combined localized targets)
 */
export const dynamic = 'force-dynamic';

/**
 * Utility to extract service and location from the URL slug array.
 * Maps segments sequentially: ['location', 'chennai', 'service', 'hospital']
 */
function parseSlugArray(slug: string[] = []) {
  let rawCat = "";
  let rawLoc = "";

  for (let i = 0; i < slug.length; i++) {
    // Detect 'service' segment and grab subsequent value
    if (slug[i] === "service" && slug[i+1]) rawCat = decodeURIComponent(slug[i+1]).replace(/-/g, ' ');
    // Detect 'location' segment and grab subsequent value
    if (slug[i] === "location" && slug[i+1]) rawLoc = decodeURIComponent(slug[i+1]).replace(/-/g, ' ');
  }
  return { rawCat, rawLoc };
}

/**
 * DYNAMIC METADATA GENERATION
 * ---------------------------
 * Dynamically constructs the <title> and <meta description> tags based on the 
 * current URL parameters to capture specific local search intent.
 */
export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug?: string[] }>, searchParams: Promise<{ page?: string }> }): Promise<Metadata> {
  const awaitedParams = await params;
  const awaitedSearch = await searchParams;
  const { rawCat, rawLoc } = parseSlugArray(awaitedParams.slug);

  let title = "Top Businesses with Customer Reviews | QTick";
  
  // Format for display (Title Case)
  const displayCat = rawCat ? rawCat.replace(/\b\w/g, l => l.toUpperCase()) : "";
  const displayLoc = rawLoc ? rawLoc.replace(/\b\w/g, l => l.toUpperCase()) : "";

  // Strategy: Prioritize high-intent localized strings
  if (displayCat && displayLoc) title = `Top ${displayCat} Services in ${displayLoc} with Customer Reviews | QTick`;
  else if (displayCat) title = `Top ${displayCat} Services with Customer Reviews | QTick`;
  else if (displayLoc) title = `Top Businesses in ${displayLoc} with Customer Reviews | QTick`;

  if (awaitedSearch.page && awaitedSearch.page !== "1") title += ` - Page ${awaitedSearch.page}`;

  return {
    title,
    description: `Discover highly rated businesses, explore customer ratings, and read verified reviews on QTick${displayLoc ? ` in ${displayLoc}` : ""}.`,
  };
}

export default async function ReviewsIndexPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ page?: string, q?: string, sort?: string }>
}) {
  const awaitedParams = await params;
  const awaitedSearch = await searchParams;
  
  const { rawCat, rawLoc } = parseSlugArray(awaitedParams.slug);

  const page = parseInt(awaitedSearch.page || "1");
  const limit = 24;
  const skip = (page - 1) * limit;

  console.log("------- DYNAMIC ROUTE SEARCH PARAMS -------");
  console.log("Slug array:", awaitedParams.slug);
  console.log("Category explicitly parsed as:", rawCat);

  const db = await getDb();
  
  // Construct complex highly scalable dynamic Mongo Aggregation
  const pipeline: any[] = [];
  pipeline.push({ $match: { "reviews.0": { $exists: true } } });

  // Search filter (text-based query)
  if (awaitedSearch.q) {
    pipeline.push({
      $match: {
        $or: [
          { name: { $regex: awaitedSearch.q, $options: "i" } },
          { description: { $regex: awaitedSearch.q, $options: "i" } },
          { slug: { $regex: awaitedSearch.q, $options: "i" } }
        ]
      }
    });
  }

  // Category filter (semantic segment) - targeting nested business object
  if (rawCat) {
    pipeline.push({
      $match: { "business.bizType": { $regex: rawCat, $options: "i" } }
    });
  }

  // Location filter (semantic segment) - cross-referencing multiple city fields
  if (rawLoc) {
    pipeline.push({
      $match: {
        $or: [
          { city: { $regex: rawLoc, $options: "i" } },
          { "business.city": { $regex: rawLoc, $options: "i" } },
          { "business.addressLocality": { $regex: rawLoc, $options: "i" } }
        ]
      }
    });
  }

  // Pre-compute dynamic statistics server side
  pipeline.push({
    $addFields: {
      reviewCount: { $size: { $ifNull: ["$reviews", []] } },
      avgRating: { $avg: "$reviews.ratingValue" },
      latestReviewDate: { $max: "$reviews.datePublished" }
    }
  });

  // Evaluate Sorting states
  if (awaitedSearch.sort === "highest") {
    pipeline.push({ $sort: { avgRating: -1, reviewCount: -1 } });
  } else if (awaitedSearch.sort === "recent") {
    pipeline.push({ $sort: { latestReviewDate: -1, reviewCount: -1 } });
  } else {
    // defaults to most reviewed
    pipeline.push({ $sort: { reviewCount: -1, avgRating: -1 } });
  }

  // Split results explicitly for Pagination chunk isolation
  pipeline.push({
    $facet: {
      metadata: [{ $count: "total" }],
      data: [{ $skip: skip }, { $limit: limit }]
    }
  });

  const aggregateResult = await db.collection("bizProfile").aggregate(pipeline).toArray();
  const totalCount = aggregateResult[0].metadata[0]?.total || 0;
  const rawBusinesses = aggregateResult[0].data;
  const totalPages = Math.ceil(totalCount / limit);

  /**
   * SEO GUARDRAIL
   * Trigger the native Next.js 404 page if a specific semantic target (Location/Service) 
   * returns 0 businesses. This prevents "thin content" indexing on empty directories.
   */
  if (totalCount === 0 && (rawCat || rawLoc)) {
    notFound(); 
  }

  // Mapped object cleanup 
  const businesses = rawBusinesses.map((biz: any) => {
    const location = biz.business?.addressLocality || biz.business?.city || biz.city || "";
    return {
      slug: biz.slug,
      name: biz.name || biz.slug.replace(/-/g, ' '),
      image: biz.image || biz.logo || null,
      category: biz.business?.bizType || biz.bizType || "Business",
      location: location,
      snippet: biz.description?.slice(0, 110) || "Read unbiased customer sentiment and insights explicitly powered via QTick.",
      reviewCount: biz.reviewCount || 0,
      avgRating: biz.avgRating ? biz.avgRating.toFixed(1) : "0.0"
    };
  });

  // SEO JSON-LD Tri-Fold Generator
  const baseUrl = "https://qtick.biz";
  const routeUrl = `${baseUrl}/reviews${rawLoc ? `/location/${rawLoc.replace(/\s+/g, '-').toLowerCase()}` : ''}${rawCat ? `/service/${rawCat.replace(/\s+/g, '-').toLowerCase()}` : ''}`;
  
  /**
   * RICH SCHEMA.ORG GENERATION
   * --------------------------
   * 1. BreadcrumbList: Maps the hierarchy (Reviews > City > Service)
   * 2. WebPage: Identifies the landing page target
   * 3. ItemList: Lists the businesses on the page for deep crawling
   */
  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Reviews", "item": `${baseUrl}/reviews` },
      ...(rawLoc ? [{ "@type": "ListItem", "position": 2, "name": rawLoc, "item": `${baseUrl}/reviews/location/${rawLoc.replace(/\s+/g, '-').toLowerCase()}` }] : []),
      ...(rawCat ? [{ "@type": "ListItem", "position": rawLoc ? 3 : 2, "name": rawCat, "item": routeUrl }] : [])
    ]
  };

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${routeUrl}#webpage`,
        "url": routeUrl,
        "name": `Top ${rawCat || ''} Businesses ${rawLoc ? `in ${rawLoc}` : ''} with Customer Reviews | QTick`.trim(),
        "description": `Discover highly rated businesses, explore customer ratings, and read verified reviews on QTick${rawLoc ? ` in ${rawLoc}` : ""}.`,
        "isPartOf": {
          "@type": "WebSite",
          "@id": "https://qtick.biz/#website"
        }
      },
      breadcrumbList,
      {
        "@type": "ItemList",
        "name": "Paginated Businesses with Reviews",
        "itemListElement": businesses.map((biz: any, index: number) => ({
          "@type": "ListItem",
          "position": index + 1,
          "url": `${baseUrl}/${biz.slug}/reviews`
        }))
      }
    ]
  };

  return (
    <div className="min-h-screen bg-white">
      {businesses.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
        />
      )}

      <main>
        {/* Discovery Hero Section */}
        <div className="relative bg-gradient-to-b from-gray-50 to-white pt-24 pb-16 px-4 border-b border-gray-100">
          <div className="container mx-auto max-w-6xl text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
              Top Businesses with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-500">Customer Reviews</span> on QTick
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Discover highly rated businesses, explore authentic customer ratings, and read verified reviews powered by QTick.
            </p>
          </div>
        </div>

        <section className="container mx-auto px-4 py-8 max-w-6xl">
          <ReviewFilters initialCat={rawCat} initialLoc={rawLoc} />

          {/* Business Layout Grid - Switched to 2 columns for Horizontal cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {businesses.length === 0 ? (
              <div className="col-span-full py-20 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No businesses found</h3>
                <p className="text-gray-500">We couldn't find any reviews matching your current filters.</p>
              </div>
            ) : (
              businesses.map((biz: any) => {
                // Safely extract up to 3 tags for the pill row
                const rawTags = biz.business?.specialityTags || biz.business?.bizSearchTags || biz.tags || [];
                const displayTags = Array.isArray(rawTags) ? rawTags.slice(0, 3) : [];

                return (
                  <article key={biz.slug} className="group flex flex-col sm:flex-row bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-gray-300 hover:shadow-lg transition-all duration-300">
                    
                    {/* Left Column (Logo & Category) */}
                    <div className="relative sm:w-2/5 md:w-1/3 bg-emerald-50/30 flex flex-col items-center justify-center p-6 border-b sm:border-b-0 sm:border-r border-gray-100 min-h-[220px]">
                      
                      {/* Top Left Category Badge */}
                      <div className="absolute top-4 left-4 bg-white border border-gray-100 shadow-sm rounded-md px-2.5 py-1 z-10">
                        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
                          {biz.category}
                        </span>
                      </div>

                      {/* White Circle Logo Container */}
                      <div className="w-28 h-28 bg-white rounded-full shadow-sm border border-gray-100 flex items-center justify-center overflow-hidden p-2 mt-4 transition-transform duration-500 group-hover:scale-105">
                        {biz.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={biz.image} alt={`${biz.name} profile image`} className="w-full h-full object-contain rounded-full" />
                        ) : (
                          <Store className="w-10 h-10 text-emerald-600" />
                        )}
                      </div>
                    </div>

                    {/* Right Column (Details) */}
                    <div className="p-5 sm:p-6 flex flex-col flex-grow sm:w-3/5 md:w-2/3">
                      
                      {/* Header Row (Title & Rating) */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h2 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                          {biz.name}
                        </h2>
                        <div className="flex-shrink-0 bg-yellow-50 px-2.5 py-1 rounded-md border border-yellow-100 flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-500" />
                          <span className="font-bold text-sm text-yellow-700">{biz.avgRating}</span>
                        </div>
                      </div>

                      {/* Descriptive Snippet */}
                      <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed mb-4">
                        {biz.snippet}...
                      </p>

                      {/* Hashtags Row */}
                      {displayTags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {displayTags.map((tag: string, i: number) => (
                            <span key={i} className="text-xs font-medium text-gray-600 bg-gray-50 px-2.5 py-1 rounded-full">
                              #{tag.replace(/\s+/g, '')}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer Row (Review Count & CTA) */}
                      <div className="mt-auto flex items-end justify-between pt-2">
                        <div className="flex flex-col">
                          <span className="text-[11px] text-gray-400 font-medium">Total Reviews</span>
                          <span className="text-sm font-semibold text-gray-800">
                            {biz.reviewCount} verified on QTick
                          </span>
                        </div>

                        <Link 
                          href={`/${biz.slug}/reviews`}
                          className="bg-[#0b1b36] hover:bg-primary text-white font-semibold py-2 px-5 rounded-xl text-sm flex items-center justify-center transition-colors shadow-sm whitespace-nowrap"
                        >
                          View Details <span className="ml-1.5 text-[10px]">❯</span>
                        </Link>
                      </div>
                    </div>

                  </article>
                );
              })
            )}
          </div>

          <ReviewPagination totalPages={totalPages} currentPage={page} />
        </section>

        {/* Scalable Internal Linking Block */}
        <section className="bg-gray-50 border-t border-gray-100 py-16">
          <div className="container mx-auto max-w-6xl px-4">
            <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Explore More Reviews Globally</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto mb-16">
              <div>
                <h4 className="font-bold text-gray-900 mb-4 px-2">Top Categories</h4>
                <ul className="space-y-2">
                  <li><Link href="/reviews/service/hair-salon" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Hair Salons</Link></li>
                  <li><Link href="/reviews/service/beauty-parlour" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Beauty Parlours</Link></li>
                  <li><Link href="/reviews/service/spa" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Spa & Centers</Link></li>
                  <li><Link href="/reviews/service/tattoo-studio" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Tattoo Studios</Link></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-bold text-gray-900 mb-4 px-2">Top Locations</h4>
                <ul className="space-y-2">
                  <li><Link href="/reviews/location/chennai" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Chennai</Link></li>
                  <li><Link href="/reviews/location/bangalore" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Bangalore</Link></li>
                  <li><Link href="/reviews/location/mumbai" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Mumbai</Link></li>
                  <li><Link href="/reviews/location/delhi" className="text-gray-600 hover:text-primary transition-colors px-2 py-1 block rounded-md hover:bg-gray-100 text-sm font-medium">Delhi</Link></li>
                </ul>
              </div>

              <div className="col-span-2 text-sm text-gray-500 leading-relaxed max-w-md mx-auto flex flex-col justify-end">
                <p>
                  <strong className="text-gray-700">QTick helps customers discover trusted local businesses</strong> through ratings and customer reviews. Browse business reviews, compare ratings, and find the best services near you efficiently.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
