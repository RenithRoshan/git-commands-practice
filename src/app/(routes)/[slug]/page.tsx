import { getCachedBizProfile } from "@/lib/services/BizDataService";
import Services from "@/app/ui/components/sections/ServicesSection/Services";
import Gallery from "@/app/ui/components/sections/GallerySection/Gallery";
import Reviews from "@/app/ui/components/sections/ReviewsSection/Reviews";
import FQAs from "@/app/ui/components/sections/FaqSection/FQASection";
import SearchTags from "@/app/ui/components/sections/SearchTagSection/SearchTags";
import { BranchesV2 } from "@/app/ui/components/sections/BranchesSection/BranchesV2";
import SlugClientComponent from "./SlugClientComponent";
import { isNotEmpty } from "@/lib/utils/helpers";
import BizHero from "@/app/ui/components/sections/HeroSection/BizHero";
import PerformanceSection from "@/app/ui/components/sections/performance/PerformanceSection";

import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import BizOffers from "@/app/ui/components/sections/OffersSection/BizOffers";
import AmenitiesSection from "@/app/ui/components/sections/Amenities/AmenitiesSection";
import { OwnerInfo } from "@/app/ui/components/sections/OwnerInfoSection/OwnerInfo";
import OpeningHours from "@/app/ui/components/sections/OpeningHoursSection/OpeningHours";
import BizStaff from "@/app/ui/components/sections/StaffSection/Staffs";
import addBlurredDataUrls from "@/lib/utils/getBase64";
import FloatingCart from "./components/FloatingCart";
import { OfferProps, ServiceProps } from "@/types/BizInfo";
import BookingEventController from "./components/BookingEventController";
import { Metadata } from "next";
import { getBaseUrl, normalizeCitySlug } from "@/lib/utils/utils";
import SearchResultsClient from "../search/SearchResultsClient";
import AppImages from "@/lib/config/AppImages";
import { CampaignProps } from "@/types/CampaignProps";
import { MasterQStatus } from "@/enums";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import AboutUsSection from "@/app/ui/components/sections/AboutSection/About";
import Products from "@/app/ui/components/sections/product/Products";
import PageTracker from "@/lib/userAction/PageTracker";
import { parseBestOfSlug, isKnownCategory } from "@/lib/utils/seo-utils";
import ProgrammaticSearchPage from "@/app/ui/components/seo/ProgrammaticSearchPage";
import AppColor from "@/lib/config/AppColors";
import { SEOBreadcrumbs } from "@/app/ui/components/seo/SEOLinks";

// This page handles both Business Profiles and Dynamic City landing pages.
// If a business slug is NOT found, it attempts to render a search results page for that city.
export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;

  const cv = resolvedSearchParams.cv as string | undefined;
  const cb = resolvedSearchParams.cb as string | undefined;
  const campaignId = cb || cv;

  let bizData: any = null;
  try {
    // Attempt to fetch business profile by slug
    bizData = await getCachedBizProfile(slug);
  } catch (err) {
    // Catch fetch failures to allow city search fallback (e.g. for /madurai)
    console.log(
      `[SEO] Biz fetch failed for slug "${slug}", attempting city fallback.`,
    );
  }

  if (!bizData) {
    // 1. Check for "Best of" pattern (e.g. best-beauty-parlours-in-chennai)
    const bestOf = parseBestOfSlug(slug);
    if (bestOf) {
      const bestTitle = `Best ${bestOf.category} in ${bestOf.city} | Top Rated & Verified – QTick`;
      const bestDesc = `Compare and find the best ${bestOf.category.toLowerCase()} in ${bestOf.city}. Read authentic reviews, view services, and book appointments online with QTick.`;
      const currentUrl = `${getBaseUrl()}/${slug}`;
      return {
        title: bestTitle,
        description: bestDesc,
        alternates: { canonical: currentUrl },
        openGraph: {
          title: bestTitle,
          description: bestDesc,
          url: currentUrl,
          images: [{ url: AppImages.searchForBiz, width: 1200, height: 630 }],
          type: "website",
        },
        robots: { index: true, follow: true },
      };
    }

    // 2. Check for Category-only pattern (e.g. /spa)
    const categoryName = isKnownCategory(slug);
    if (categoryName) {
      const catTitle = `${categoryName} Near You | Find & Book Top ${categoryName} Online – QTick`;
      const catDesc = `Discover the best-rated ${categoryName.toLowerCase()} near you. Compare prices, read reviews, and book services instantly with QTick verified partners.`;
      const currentUrl = `${getBaseUrl()}/${slug}`;
      return {
        title: catTitle,
        description: catDesc,
        alternates: { canonical: currentUrl },
        openGraph: {
          title: catTitle,
          description: catDesc,
          url: currentUrl,
          images: [{ url: AppImages.searchForBiz, width: 1200, height: 630 }],
          type: "website",
        },
        robots: { index: true, follow: true },
      };
    }

    // 3. Fallback to City-only pattern (e.g. /madurai)
    const cityDisplay = normalizeCitySlug(slug);
    const searchTitle = `Best Services and Businesses in ${cityDisplay} | QTick`;
    const searchDesc = `Discover verified local businesses, compare services, and book appointments online in ${cityDisplay} with QTick. Find top-rated salons, clinics, and more.`;
    const currentUrl = `${getBaseUrl()}/${slug}`;

    return {
      title: searchTitle,
      description: searchDesc,
      alternates: { canonical: currentUrl },
      openGraph: {
        title: searchTitle,
        description: searchDesc,
        url: currentUrl,
        images: [{ url: AppImages.searchForBiz, width: 1200, height: 630 }],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: searchTitle,
        description: searchDesc,
        images: [AppImages.searchForBiz],
      },
      robots: { index: true, follow: true },
    };
  }

  // Found business profile - generate business SEO
  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const category = bizData.bizType || "Business";
  const name = bizData.seoSchema?.name || bizData.name || "Business Profile";

  let title = `${name} – ${category} in ${city} | QTick Biz Profile`;
  let description = bizData.seoSchema?.description || bizData.description || "";
  description =
    description.length > 150
      ? description.substring(0, 147) + "..."
      : `${description} – Verified ${category.toLowerCase()} in ${city}. Services, offers, reviews & contact on QTick.`;

  let image = bizData.ogImage || bizData.qlogo || "/qtick-logo.png";

  if (campaignId) {
    try {
      const baseUrl = getBaseUrl();
      const previewUrl = `${baseUrl}/api/campaign/${slug}/${campaignId}/preview`;
      const res = await fetch(previewUrl, {
        method: "GET",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        const result = await res.json();
        const campaign = result?.data;

        if (campaign) {
          title = campaign.title || title;
          description = campaign.description || description;
          image = campaign.image || image;
        }
      }
    } catch (err) {
      console.error("Campaign preview fetch error:", err);
    }
  }

  const canonicalUrl = `${getBaseUrl()}/${slug}${
    campaignId ? `?${cb ? "cb" : "cv"}=${campaignId}` : ""
  }`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [{ url: image, width: 1200, height: 630 }],
      type: "website",
      locale: "en_IN",
      siteName: "QTick Biz Profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots:
      bizData.status === MasterQStatus.Active ||
      bizData.status === MasterQStatus.Open
        ? { index: true, follow: true }
        : { index: false },
  };
}

export default async function BusinessProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const start = performance.now();
  const { slug } = await params;
  console.info(`Generating metadata for business slug: ${slug}`);

  let bizData: any = null;
  try {
    // Attempt to fetch business profile by slug
    bizData = await getCachedBizProfile(slug);
  } catch (err) {
    // Error indicates slug is likely a city or invalid; fallback to search
    console.log(
      `[Page] Biz fetch failed for slug "${slug}", attempting city fallback.`,
    );
  }

  if (!bizData) {
    const currentUrl = `${getBaseUrl()}/${slug}`;

    // 1. Check for "Best of" pattern (e.g. best-beauty-parlours-in-chennai)
    const bestOf = parseBestOfSlug(slug);
    if (bestOf) {
      return (
        <ProgrammaticSearchPage
          title={`Best ${bestOf.category} in ${bestOf.city}`}
          description={`Discover the top-rated and verified ${bestOf.category.toLowerCase()} in ${bestOf.city}. Compare services, read authentic reviews, and book appointments online with QTick.`}
          city={bestOf.city}
          category={bestOf.category}
          url={currentUrl}
        />
      );
    }

    // 2. Check for Category-only pattern (e.g. /spa)
    const categoryName = isKnownCategory(slug);
    if (categoryName) {
      return (
        <ProgrammaticSearchPage
          title={`${categoryName} Near You`}
          description={`Find the best ${categoryName.toLowerCase()} near your location. Discover verified service providers, compare ratings, and book appointments instantly on QTick.`}
          category={categoryName}
          url={currentUrl}
        />
      );
    }

    // 3. Fallback to City-only pattern (e.g. /madurai)
    // --- Programmatic Fallback ---
    // If no business matches the slug, we treat it as a potential city or category hub.
    // This ensures that legacy or regional URLs still land on high-value search results.
    const cityDisplay = normalizeCitySlug(slug);
    return (
      <ProgrammaticSearchPage
        title={`Local Services in ${cityDisplay}`}
        description={`Explore top-rated salons, spas, restaurants, and other local services in ${cityDisplay}. Discover and book trusted businesses verified by QTick.`}
        city={cityDisplay}
        url={currentUrl}
      />
    );
  }

  console.groupCollapsed(`[Perf] BizProfilePage: ${slug}`);
  console.info(
    `⏱️ Page load took ${(performance.now() - start).toFixed(2)} ms`,
  );
  console.groupEnd();

  const allServices: ServiceProps[] = [];
  bizData.itemGroups.forEach((group) => {
    group.items.forEach((service) => {
      allServices.push(service);
    });
  });

  const allOffers: OfferProps[] = bizData.offers || [];

  // const socialMediaLinks = bizData.socialMediaLinks;
  // const canShowSocialLinkSection =
  //   socialMediaLinks &&
  //   Object.values(socialMediaLinks).some((link) => isNotEmpty(link));

  // const bgColor = bizData.business.profile.colorScheme.background;

  console.log(bizData.bizId);

  return (
    <>
      <main
        style={{ backgroundColor: AppColor.background }}
        className="container mx-auto"
      >
        <PageTracker bizId={bizData.bizId} />
        <SlugClientComponent
          services={allServices}
          offers={allOffers}
          bizId={bizData.bizId}
          slugName={bizData.slugName || bizData.slug}
        />
        <BizHeroWrapper bizData={bizData} id="hero" />
        {/* Sticky business-specific navigation bar */}
        <BizNavBar
          bizData={bizData}
          initialSticky={bizData?.banner?.images.length === 0}
        />
        {/*
          Main content container with dynamic padding-top. 
          If no banner image is present, we add pt-[74px] (or pt-[86px] on desktop) 
          to ensure the content clears the fixed site header.
        */}
        <div
          className={`4xl:mx-auto 4xl:max-w-[1440px] mb-6 ${bizData?.banner?.images?.length === 0 ? "pt-[74px] md:pt-[86px]" : ""}`}
        >
          <div className="flex flex-col gap-2 min-h-screen xl:grid lg:grid-cols-[78%_21%]">
            {/* Left Section */}
            <aside className="space-y-6 mx-2 md:ml-1.5 mt-7">
              {bizData.offers.length > 0 && (
                <BizOffers bizData={bizData} id="offers" />
              )}

              <PerformanceSection id="performance" bizData={bizData} />

              <AboutUsSection id="aboutUs" description={bizData.description} />

              <AmenitiesSection id="amenities" bizData={bizData} />

              {bizData.itemGroups.length > 0 && (
                <Services id="services" bizData={bizData} />
              )}

              <Products id="products" bizData={bizData} />

              {(bizData.gallery.reels.length > 0 ||
                bizData.gallery.images.length > 0) && (
                <Gallery id="gallery" bizData={bizData} />
              )}

              {bizData.reviews.length > 0 && (
                <Reviews id="reviews" bizData={bizData} />
              )}

              {bizData.branches.length > 0 && <BranchesV2 bizData={bizData} />}

              {bizData.qna.length > 0 && <FQAs id="faqs" bizData={bizData} />}

              {bizData.agents.length > 0 && (
                <BizStaff id="staffs" bizData={bizData} />
              )}

              {bizData.business.bizSearchTags.length > 0 && (
                <SearchTags id="searchTags" bizData={bizData} />
              )}
            </aside>

            {/* Right Section */}
            <aside className="flex flex-col gap-6 md:mt-6">
              <OwnerInfo bizData={bizData} />
              <OpeningHours bizData={bizData} />
            </aside>
          </div>
        </div>
      </main>

      {/* SEO: Breadcrumb + Discover More — links back to city and category hubs */}
      {/* This strengthens the crawl graph: Business → Category → City → Home */}
      {(() => {
        const city =
          bizData.business.city || bizData.business.addressLocality || "";
        const bizType = bizData.bizType || "";
        const citySlug = city.toLowerCase().replace(/\s+/g, "-");
        const catSlug = bizType.toLowerCase().replace(/\s+/g, "-");
        const state =
          bizData.business.state ||
          bizData.seoSchema?.address?.addressRegion ||
          "";
        const stateSlug = state.toLowerCase().replace(/\s+/g, "-");

        return (
          <div className="flex flex-col items-center px-4 py-8">
            {/* Contextual links back to hub pages */}
            {(city || bizType || state) && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2 text-sm justify-start">
                <span className="text-gray-500 self-center">
                  Discover more:
                </span>
                {city && bizType && (
                  <a
                    href={`/${citySlug}/${catSlug}`}
                    className="text-primary hover:underline font-medium"
                    title={`${bizType} in ${city}`}
                  >
                    {bizType} in {city}
                  </a>
                )}
                {city && <span className="text-gray-300">‣</span>}
                {city && (
                  <a
                    href={`/${citySlug}`}
                    className="text-primary hover:underline font-medium"
                    title={`Businesses in ${city}`}
                  >
                    All businesses in {city}
                  </a>
                )}
                {state && <span className="text-gray-300">‣</span>}
                {state && (
                  <a
                    href={`/${stateSlug}`}
                    className="text-primary hover:underline font-medium"
                    title={`Businesses in ${state}`}
                  >
                    Discover more in {state}
                  </a>
                )}
              </div>
            )}
          </div>
        );
      })()}
      <FloatingCart bizData={bizData} />
      <BookingEventController bizData={bizData} />
    </>
  );
}

export async function BizHeroWrapper({ bizData, id }) {
  const bannerImagesWithBlur = await addBlurredDataUrls(
    bizData?.banner?.images ?? [],
  );

  return (
    <BizHero
      bizData={bizData}
      bannerImagesWithBlur={bannerImagesWithBlur}
      id={id}
    />
  );
}
