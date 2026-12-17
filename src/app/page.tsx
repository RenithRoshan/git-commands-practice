import AppImages from "@/lib/config/AppImages";
import HomeClient from "./HomeClient";
import PerfLogger from "@/lib/components/PerfLogger";
import { Metadata } from "next";
import { getBaseUrl } from "@/lib/utils/utils";
import { siteConfig, baseMetadata } from "@/lib/config/metadata";
import PageTracker from "@/lib/userAction/PageTracker";

export const revalidate = 60;
export const dynamic = "force-dynamic";

// SEO: Static metadata for the homepage.
export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = siteConfig.url;
  const title =
    "QTick Biz Profile - Local Business Directory Listing | Discover Local Businesses Near You | Book Services & Offers Online – QTick";
  const description =
    "Discover verified top-rated local businesses, explore services, read reviews & ratings, and book appointments online with QTick across India";

  return {
    ...baseMetadata,

    title,
    description,

    openGraph: {
      ...baseMetadata.openGraph,
      title,
      description,
      url: siteUrl,
      images: [
        {
          url: AppImages.qtick || AppImages.qtick_logo,
          width: 1200,
          height: 630,
          alt: "QTick Biz Profile – Local Services in Tamil Nadu",
        },
      ],
    },

    twitter: {
      ...baseMetadata.twitter,
      title,
      description,
      images: [AppImages.qtick || AppImages.qtick_logo],
    },

    alternates: {
      canonical: siteUrl,
    },
  };
}

export default async function HomePage() {
  try {
    const baseUrl = getBaseUrl();

    const [homeDataRes] = await Promise.all([
      fetch(`${baseUrl}/api/home`, {
        next: { revalidate: revalidate },
      }),
    ]);

    if (!homeDataRes.ok) throw new Error("Failed to load home data");

    const homeData = await homeDataRes.json();

    return (
      <>
        <PerfLogger label="Home SSR Render" />
        <PageTracker bizId={0} clearSearchIdOnLeave="on-enter" />
        <HomeClient initialData={homeData} />
        <PerfLogger label="Home SSR Render" isEndEvent />
      </>
    );
  } catch (error) {
    console.error("HomePage error:", error);
    throw error;
  }
}
