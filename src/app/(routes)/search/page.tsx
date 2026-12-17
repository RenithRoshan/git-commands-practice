import AppImages from "@/lib/config/AppImages";
import { Metadata } from "next";
import SearchResultsClient from "./SearchResultsClient";
import { getBaseUrl } from "@/lib/utils/utils";
import PageTracker from "@/lib/userAction/PageTracker";

export const metadata: Metadata = {};

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = searchParams ? await searchParams : {};

  const q =
    typeof params.q === "string"
      ? params.q
      : Array.isArray(params.q)
        ? params.q[0]
        : "";
  const cat =
    typeof params.cat === "string"
      ? params.cat
      : Array.isArray(params.cat)
        ? params.cat[0]
        : "";
  const loc =
    typeof params.loc === "string"
      ? params.loc
      : Array.isArray(params.loc)
        ? params.loc[0]
        : "";
  const view =
    typeof params.view === "string"
      ? params.view
      : Array.isArray(params.view)
        ? params.view[0]
        : "grid";

  const searchTitle =
    q || cat
      ? `${q || cat} in ${loc || "Your City"} – QTick Biz Profile`
      : "Search Local Businesses – QTick Biz Profile";

  const searchDesc =
    q || cat
      ? `Find verified ${q || cat.toLowerCase()} in ${loc || "your area"}. Check reviews, offers, contact details & book services easily on QTick.`
      : "Search for salons, plumbers, electricians, event planners & more near by you. Trusted local directory.";

  const currentUrl = `${getBaseUrl()}/search?${new URLSearchParams(params as any).toString()}`;

  const pageMetadata: Metadata = {
    title: searchTitle,
    description: searchDesc,
    openGraph: {
      title: searchTitle,
      description: searchDesc,
      url: currentUrl,
      images: [
        {
          url: AppImages.searchForBiz,
          width: 1200,
          height: 630,
          alt: `${searchTitle} – QTick Local Business`,
        },
      ],
      type: "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: searchTitle,
      description: searchDesc,
      images: {
        url: AppImages.searchForBiz,
        alt: `${searchTitle} – QTick`,
      },
    },
    robots: { index: true, follow: true },
    alternates: { canonical: currentUrl },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: searchTitle,
            description: searchDesc,
            url: currentUrl,
            isPartOf: {
              "@type": "WebSite",
              name: "QTick Biz Profile",
              url: getBaseUrl(),
            },
            breadcrumb: {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: getBaseUrl(),
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Search",
                  item: `${getBaseUrl()}/search`,
                },
              ],
            },
            potentialAction: {
              "@type": "SearchAction",
              target: `${getBaseUrl()}/search?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          }),
        }}
      />

      <PageTracker bizId={0} clearSearchIdOnLeave="on-unload" />
      <SearchResultsClient
        initialQuery={q}
        initialCategory={cat}
        initialView={view as "grid" | "list"}
        initialLocation={loc}
      />
    </>
  );
}
