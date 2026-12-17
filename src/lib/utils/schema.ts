import { BizInfo, OfferProps, ServiceProps } from "@/types/BizInfo";
import { getBaseUrl } from "@/lib/utils/utils";
import { getCountryByCurrencySymbol } from "@/lib/data/countries";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";

/**
 * Deeply cleans an object by removing all null, undefined, empty strings, 
 * empty arrays, or empty objects recursively.
 */
export function deepClean(obj: any): any {
  if (Array.isArray(obj)) {
    const cleanedArr = obj
      .map(v => (v && typeof v === 'object' ? deepClean(v) : v))
      .filter(v => 
        v !== null && 
        v !== undefined && 
        v !== "" && 
        !(Array.isArray(v) && v.length === 0) &&
        !(typeof v === 'object' && Object.keys(v).length === 0)
      );
    return cleanedArr.length > 0 ? cleanedArr : undefined;
  }
  
  if (obj && typeof obj === 'object') {
    const cleanedObj: any = {};
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      const cleanedValue = (value && typeof value === 'object') ? deepClean(value) : value;

      if (
        cleanedValue !== null &&
        cleanedValue !== undefined &&
        cleanedValue !== "" &&
        !(Array.isArray(cleanedValue) && cleanedValue.length === 0) &&
        !(typeof cleanedValue === 'object' && Object.keys(cleanedValue).length === 0)
      ) {
        cleanedObj[key] = cleanedValue;
      }
    });
    return Object.keys(cleanedObj).length > 0 ? cleanedObj : undefined;
  }
  return obj;
}

/**
 * Sanitizes a price string to be numeric only for Schema.org compatibility.
 * e.g., "₹ 200" -> "200"
 */
function sanitizePrice(price: any): string | undefined {
  if (!price) return undefined;
  const str = String(price);
  const numeric = str.replace(/[^\d.]/g, '');
  return numeric || undefined;
}

/**
 * Normalizes time strings to HH:mm 24-hour format for Schema.org.
 * e.g., "08:00 AM" -> "08:00", "11:30 PM" -> "23:30"
 */
function formatTo24h(time: string): string | undefined {
  if (!time) return undefined;
  
  // Clean the input
  const cleanTime = time.trim().toUpperCase();
  const match = cleanTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  
  if (!match) {
    // Already in HH:mm or close to it
    const basicMatch = cleanTime.match(/^(\d{1,2}):(\d{2})$/);
    if (basicMatch) {
      const h = basicMatch[1].padStart(2, '0');
      const m = basicMatch[2];
      return `${h}:${m}`;
    }
    return undefined;
  }

  let [_, hours, minutes, period] = match;
  let h = parseInt(hours, 10);

  if (period === "PM" && h < 12) h += 12;
  if (period === "AM" && h === 12) h = 0;

  return `${String(h).padStart(2, '0')}:${minutes}`;
}

/**
 * Ensures a URL is absolute by prefixing it with the base URL if needed.
 */
function ensureAbsoluteUrl(url: string | undefined, baseUrl: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http') || url.startsWith('//')) return url;
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Maps QTick business categories to Schema.org types.
 */
export function getBusinessSchemaType(bizType: string, bizName: string = ""): string {
  const type = (bizType || "").toLowerCase().trim();
  const name = (bizName || "").toLowerCase().trim();
  
  const isMatch = (str: string) => type.includes(str) || name.includes(str);

  // Specific priority matches - Spa prioritizes over general BeautySalon
  if (isMatch("spa")) return "Spa";
  if (isMatch("hair salon")) return "HairSalon";
  if (isMatch("beauty parlour") || isMatch("beauty salon") || isMatch("salon")) return "BeautySalon";
  if (isMatch("dental") || isMatch("dentist")) return "Dentist";
  if (isMatch("hospital") || isMatch("clinic")) return "Hospital";
  
  return "LocalBusiness";
}

/**
 * Correctly maps services to Schema.org Offers and Services.
 * price and priceCurrency are placed on the Offer, not the Service.
 */
export function mapServicesToOffers(bizData: BizInfo) {
  const currencyCode = getCountryByCurrencySymbol(bizData.business?.priceCurrency)?.currencyCode || "INR";
  
  // Use a Map to deduplicate services by name to avoid redundant entries
  const seenNames = new Set<string>();
  
  const itemListElement = bizData.itemGroups?.flatMap(group =>
    group.items?.map((s: ServiceProps) => {
      if (!s.name) return null;
      
      const normalizedName = s.name.trim().toLowerCase();
      if (seenNames.has(normalizedName)) return null;
      seenNames.add(normalizedName);
      
      const price = sanitizePrice(s.price);
      
      return {
        "@type": "Offer",
        "price": price,
        "priceCurrency": price ? currencyCode : undefined,
        "itemOffered": {
          "@type": "Service",
          "name": s.name,
          "description": s.description || undefined
        }
      };
    })
  ).filter(Boolean);

  if (!itemListElement || itemListElement.length === 0) return undefined;

  return {
    "@type": "OfferCatalog",
    "name": "Available Services",
    "itemListElement": itemListElement
  };
}

/**
 * Main generator for Business Profile JSON-LD.
 * Ensures strict validity and minimal output.
 */
export function generateBusinessJSONLD(bizData: BizInfo) {
  const baseUrl = getBaseUrl();
  const canonicalUrl = `${baseUrl}/${bizData.slug}`;
  const bizType = getBusinessSchemaType(
    bizData.business?.bizType || bizData.bizType || "", 
    bizData.name || bizData.business?.legalName
  );

  const reviews = bizData.reviews || [];
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.ratingValue, 0) / reviews.length
    : null;

  const schema = {
    "@context": "https://schema.org",
    "@type": bizType,
    "@id": `${canonicalUrl}#business`,
    "url": canonicalUrl,
    "name": bizData.seoSchema?.name || bizData.name || bizData.business?.legalName,
    "description": bizData.seoSchema?.description || bizData.description || bizData.business?.description,
    "image": ensureAbsoluteUrl((bizData.ogImage || bizData.qlogo || bizData.image) as string, baseUrl) || `${baseUrl}/qtick-logo.png`,
    "logo": ensureAbsoluteUrl(bizData.qlogo as string, baseUrl) || `${baseUrl}/qtick-logo.png`,
    "telephone": bizData.seoSchema?.telephone || bizData.phone || bizData.business?.telephone,
    "email": bizData.business?.email,
    "priceRange": bizData.business?.priceCurrency || "$$",
    "currenciesAccepted": getCountryByCurrencySymbol(bizData.business?.priceCurrency)?.currencyCode,
    
    "address": {
      "@type": "PostalAddress",
      "streetAddress": bizData.seoSchema?.address?.streetAddress || bizData.landmark || bizData.business?.streetAddress,
      "addressLocality": bizData.seoSchema?.address?.addressLocality || bizData.city || bizData.business?.city || DEFAULT_LOCATION.city,
      "addressRegion": bizData.business?.state || bizData.seoSchema?.address?.addressRegion,
      "postalCode": bizData.business?.postalCode || bizData.seoSchema?.address?.postalCode,
      "addressCountry": bizData.business?.addressCountry || "IN"
    },
    
    "geo": (bizData.latitude || bizData.longitude) ? {
      "@type": "GeoCoordinates",
      "latitude": bizData.latitude || undefined,
      "longitude": bizData.longitude || undefined
    } : undefined,

    "openingHoursSpecification": (bizData.openingHours || []).map(h => ({
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": h.day,
      "opens": formatTo24h(h.startTime),
      "closes": formatTo24h(h.endTime)
    })).filter(h => h.opens && h.closes),

    "aggregateRating": reviews.length > 0 ? {
      "@type": "AggregateRating",
      "ratingValue": avgRating?.toFixed(1),
      "reviewCount": reviews.length,
      "bestRating": "5",
      "worstRating": "1"
    } : undefined,

    "review": reviews.slice(0, 10).map(r => ({
      "@type": "Review",
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": r.ratingValue,
        "bestRating": "5"
      },
      "author": {
        "@type": "Person",
        "name": r.name || "Verified Customer"
      },
      "reviewBody": r.reviewBody || "",
      "datePublished": r.datePublished || undefined
    })),

    "hasOfferCatalog": mapServicesToOffers(bizData),

    "sameAs": [
      bizData.socialMediaLinks?.webUrl,
      bizData.socialMediaLinks?.fbUrl,
      bizData.socialMediaLinks?.instaUrl,
      bizData.socialMediaLinks?.twUrl,
      bizData.socialMediaLinks?.lnUrl,
      bizData.socialMediaLinks?.ytUrl
    ].filter(Boolean) as string[]
  };

  const breadcrumbs = {
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": baseUrl
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": (bizData.business?.city || bizData.city || DEFAULT_LOCATION.city) + " Businesses",
        "item": `${baseUrl}/reviews/location/${(bizData.business?.city || bizData.city || DEFAULT_LOCATION.city).toLowerCase().replace(/\s+/g, '-')}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": bizData.name || bizData.business?.legalName,
        "item": canonicalUrl
      }
    ]
  };

  const graph: any[] = [
    schema,
    breadcrumbs
  ];

  if ((bizData.qna?.length ?? 0) > 0) {
    graph.push({
      "@type": "FAQPage",
      "mainEntity": bizData.qna?.map(q => ({
        "@type": "Question",
        "name": q.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": q.answer
        }
      }))
    });
  }

  // Final Deep Clean and wrap in @context
  return deepClean({
    "@context": "https://schema.org",
    "@graph": graph
  });
}

/**
 * Main generator for Business Reviews JSON-LD.
 * Used on the /[slug]/reviews page.
 */
export function generateReviewSchema(bizData: BizInfo) {
  const baseUrl = getBaseUrl();
  const canonicalUrl = `${baseUrl}/${bizData.slug}/reviews`;
  
  const reviews = bizData.reviews || [];
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.ratingValue, 0) / reviews.length
    : null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Review",
    "itemReviewed": {
      "@type": getBusinessSchemaType(
        bizData.business?.bizType || bizData.bizType, 
        bizData.name || bizData.business?.legalName
      ),
      "name": bizData.name || bizData.business?.legalName,
      "image": ensureAbsoluteUrl((bizData.ogImage || bizData.qlogo || bizData.image) as string, baseUrl) || `${baseUrl}/qtick-logo.png`,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": bizData.business?.streetAddress,
        "addressLocality": bizData.business?.city || bizData.city,
        "addressCountry": bizData.business?.addressCountry || "IN"
      }
    },
    "aggregateRating": reviews.length > 0 ? {
      "@type": "AggregateRating",
      "ratingValue": avgRating?.toFixed(1),
      "reviewCount": reviews.length,
      "bestRating": "5",
      "worstRating": "1"
    } : undefined
  };

  const breadcrumbs = {
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": baseUrl
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": bizData.name,
        "item": `${baseUrl}/${bizData.slug}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": "Reviews",
        "item": canonicalUrl
      }
    ]
  };

  return deepClean({
    "@context": "https://schema.org",
    "@graph": [schema, breadcrumbs]
  });
}
