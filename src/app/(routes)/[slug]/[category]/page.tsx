import { Metadata } from "next";
import { getBaseUrl, normalizeCitySlug, normalizeCategorySlug } from "@/lib/utils/utils";
import AppImages from "@/lib/config/AppImages";
import { POST } from "@/app/api/biz/search/route";
import { NextRequest } from "next/server";
import ProgrammaticSearchPage from "@/app/ui/components/seo/ProgrammaticSearchPage";
import { isKnownCategory } from "@/lib/utils/seo-utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; category: string }> | { slug: string; category: string };
}): Promise<Metadata> {
  const resolvedParams = await params;
  const cityDisplay = normalizeCitySlug(resolvedParams.slug);
  const categoryDisplay = normalizeCategorySlug(resolvedParams.category);
  const isPrimaryCategory = !!isKnownCategory(resolvedParams.category);

  const searchTitle = isPrimaryCategory 
    ? `Best ${categoryDisplay} in ${cityDisplay} | QTick`
    : `${categoryDisplay} Services in ${cityDisplay} | Find & Book – QTick`;
    
  const searchDesc = isPrimaryCategory
    ? `Discover the best ${categoryDisplay.toLowerCase()} in ${cityDisplay}. Compare services, read reviews, and book trusted local businesses on QTick.`
    : `Find top-rated ${categoryDisplay.toLowerCase()} services in ${cityDisplay}. Compare prices, reviews, and book instantly with verified local providers.`;

  const currentUrl = `${getBaseUrl()}/${resolvedParams.slug}/${resolvedParams.category}`;

  return {
    title: searchTitle,
    description: searchDesc,
    openGraph: {
      title: searchTitle,
      description: searchDesc,
      url: currentUrl,
      images: [{ url: AppImages.searchForBiz, width: 1200, height: 630 }],
      type: "website",
    },
    robots: { index: true, follow: true },
    alternates: { canonical: currentUrl },
  };
}

export default async function CityCategoryPage({
  params,
}: {
  params: Promise<{ slug: string; category: string }> | { slug: string; category: string };
}) {
  const resolvedParams = await params;
  const cityDisplay = normalizeCitySlug(resolvedParams.slug);
  const categoryDisplay = normalizeCategorySlug(resolvedParams.category);
  const isPrimaryCategory = !!isKnownCategory(resolvedParams.category);
  const currentUrl = `${getBaseUrl()}/${resolvedParams.slug}/${resolvedParams.category}`;

  // Fetch initial data for ItemList Schema
  let businesses: any[] = [];
  try {
    const searchReq = new NextRequest(new URL(`${getBaseUrl()}/api/biz/search`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: cityDisplay,
        [isPrimaryCategory ? "category" : "name"]: categoryDisplay,
        page: 0,
        limit: 10,
      }),
    });
    
    const res = await POST(searchReq);
    if (res.ok) {
      const json = await res.json();
      businesses = json.data || [];
    }
  } catch (err) {
    console.error("Error fetching business list for schema:", err);
  }

  const pageTitle = isPrimaryCategory
    ? `Top ${categoryDisplay} in ${cityDisplay}`
    : `${categoryDisplay} Services in ${cityDisplay}`;

  const pageDesc = isPrimaryCategory
    ? `Discover the best ${categoryDisplay.toLowerCase()} in ${cityDisplay}. Compare services, read authentic reviews, and instantly book trusted local businesses on QTick.`
    : `Find the best ${categoryDisplay.toLowerCase()} providers in ${cityDisplay}. Review service offerings, compare ratings, and book your appointment online.`;

  return (
    <ProgrammaticSearchPage 
      title={pageTitle}
      description={pageDesc}
      city={cityDisplay}
      category={isPrimaryCategory ? categoryDisplay : ""}
      query={!isPrimaryCategory ? categoryDisplay : ""}
      url={currentUrl}
      businesses={businesses}
    />
  );
}
