"use client";
import { ExploreOfferProps } from "@/types/HomeViewModel";

import { useEffect, useRef, useState } from "react";

import { OfferCard } from "./ExploreOfferCard";
import LoadingExploreOfferState from "./loadingExploreOfferState";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { getCountryByCountryCode } from "@/lib/data/countries";

function ExploreOffers({
  isLoading,
  offers,
  location,
  sectionTitle = "Explore Offers Around You",
  sectionSubTitle = "Explore hot and popular business Offers",
}: ExploreOfferProps) {
  const defaultCount = 6;
  const [visibleCount, setVisibleCount] = useState(defaultCount);
  const [localExploreOffers, setExploreOffers] = useState(offers);
  const titleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setExploreOffers(offers);
  }, [offers]);

  const handleLoadMore = () => {
    const hasMore = visibleCount < localExploreOffers.length;
    if (hasMore) {
      setVisibleCount((count) => count + defaultCount);
    } else {
      setVisibleCount(defaultCount);

      titleRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const toggleFavourite = (slug: string, offerId?: number) => {
    setExploreOffers((prev) =>
      prev.map((offer) =>
        offer.slug === slug && offer.id === offerId
          ? { ...offer, favourite: !offer.favourite }
          : offer,
      ),
    );
  };

  const visibleOffers = localExploreOffers.slice(0, visibleCount);
  const hasMore = visibleCount < localExploreOffers.length;
  const canShowLess = visibleCount > defaultCount;
  const shouldShowButton = hasMore || canShowLess;

  return (
    <section aria-labelledby="offers-section-heading" className="home-section">
      <div className="secHeading-wrap text-center" ref={titleRef}>
        <h2 id="offers-section-heading" className="sectionHeading">
          {sectionTitle} {location && `in ${location}`}
        </h2>
        <p>{sectionSubTitle}</p>
      </div>

      <div className="container">
        {isLoading ? (
          <LoadingExploreOfferState />
        ) : (
          <>
            {visibleOffers.length > 0 ? (
              <>
                {/* Offer Cards */}
                <div className="explore-offer-card-grid">
                  {visibleOffers.map((offer, index) => (
                    <OfferCard
                      key={index}
                      offerImage={offer.offerImage}
                      bizLogo={offer.bizLogo}
                      title={offer.bizName}
                      area={offer.area}
                      branch={offer.branch}
                      category={offer.category}
                      categoryId={offer.categoryId}
                      offerStatus={offer.offerStatus}
                      regularPrice={offer.regularPrice}
                      offerPrice={offer.offerPrice}
                      favCount={offer.favCount}
                      slug={offer.slug}
                      offerid={offer.id}
                      favourite={offer.favourite}
                      onToggleFav={() => toggleFavourite(offer.slug, offer.id)}
                      bizInfo={undefined}
                      bizId={offer.bizId}
                      srvcId={offer.itemId}
                      addressCountry={offer.addressCountry}
                      campId={offer.campId}
                      duration={offer.duration}
                      offerDescription={offer.offerDescription}
                      showShare={false}
                      canBook={offer.canBook}
                      canEnquire={offer.canEnquire}
                      index={index}
                    />
                  ))}
                </div>

                {shouldShowButton && (
                  <div className="flex justify-center mt-10">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="supportButton border active:border focus:border-none"
                      aria-label={
                        hasMore ? "Load more offers" : "Show fewer offers"
                      }
                    >
                      {hasMore ? "Load More" : "Show Less"}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <span className="flex justify-center text-sm text-gray-400">
                {`No offer data available in ${location}`}
              </span>
            )}
          </>
        )}
      </div>

      {!isLoading && visibleOffers.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: `Promotional Offers in ${location || DEFAULT_LOCATION.city}`,
              itemListElement: visibleOffers.map((offer, i) => {
                const country = getCountryByCountryCode(offer.addressCountry);

                return {
                  "@type": "ListItem",
                  position: i + 1,
                  item: {
                    "@type": "Offer",
                    name: offer.bizName,
                    description:
                      offer.offerDescription ||
                      `Special offer from ${offer.bizName}`,
                    url:
                      typeof window !== "undefined"
                        ? `${window.location.origin}/${offer.slug}?cb=${offer.campId}`
                        : `/${offer.slug}`,
                    priceSpecification: {
                      "@type": "PriceSpecification",
                      price: offer.offerPrice || offer.regularPrice,
                      priceCurrency: country?.currencyCode,
                    },
                    price: offer.offerPrice || offer.regularPrice,
                    priceCurrency: country?.currencyCode,
                    availability: "https://schema.org/InStock",
                    seller: {
                      "@type": "LocalBusiness",
                      name: offer.bizName,
                      address: {
                        "@type": "PostalAddress",
                        streetAddress: offer.area || "",
                        addressLocality:
                          offer.city || location || DEFAULT_LOCATION.city,
                        // addressRegion: "Tamil Nadu",
                        postalCode: offer.pinCode || "",
                        addressCountry: offer.addressCountry,
                      },
                    },
                    areaServed: location || DEFAULT_LOCATION.city,
                    eligibleRegion: offer.addressCountry,
                  },
                };
              }),
            }),
          }}
        />
      )}
    </section>
  );
}

export default ExploreOffers;
