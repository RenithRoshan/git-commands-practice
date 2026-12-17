"use client";
import { BizInfo, OfferProps } from "@/types/BizInfo";
import { CarouselSlide } from "../../CarouselSlide";
import { OfferCard } from "../../home/ExploreOffersSection/ExploreOfferCard";
import { useEffect, useState } from "react";
import {
  CustomLeftArrow,
  CustomRightArrow,
} from "../../shared/CarouselCustomArrows";
import { getBaseUrl } from "@/lib/utils/utils";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

export default function BizOffers({
  id,
  bizData,
}: {
  id: string;
  bizData: BizInfo;
}) {
  const [localBizOffers, setBizOffers] = useState(bizData.offers);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(localBizOffers.length > 1);

  const pauseAutoplayTemporarily = () => {
    setAutoPlayEnabled(false);

    // resume after 4 seconds
    setTimeout(() => {
      setAutoPlayEnabled(localBizOffers.length > 1);
    }, 4000);
  };

  useEffect(() => {
    const sortedOffers = [...bizData.offers].sort((a, b) => {
      return new Date(b.updatedOn).getTime() - new Date(a.updatedOn).getTime();
    });

    setBizOffers(sortedOffers);
  }, [bizData.offers]);

  const toggleFavourite = (slug: string, offerId?: number) => {
    setBizOffers((prev) =>
      prev.map((offer) =>
        offer.slug === slug && offer.id === offerId
          ? { ...offer, favourite: !offer.favourite }
          : offer,
      ),
    );
  };

  return (
    <ProfileSectionCard
      id={id}
      customClass="scroll-mt-36"
      primaryTitle="OUR OFFERS"
      secondaryTitle={`Special Limited Time Offers at ${bizData.ogTitle}`}
    >
      {" "}
      <CarouselSlide
        infinite={false}
        showDots={localBizOffers.length > 3}
        showArrows={localBizOffers.length > 1}
        autoPlay={autoPlayEnabled}
        customLeftArrow={<CustomLeftArrow />}
        customRightArrow={<CustomRightArrow />}
        centerModes={false}
        className="p-0 m-0"
        desktopItems={3}
        itemClassName={`pr-2 ${localBizOffers.length > 3 && "pb-8"}`}
      >
        {localBizOffers.map((offer: OfferProps, index: number) => {
          return (
            <div
              key={index}
              itemScope
              itemType="https://schema.org/Offer"
              aria-label={`Offer: ${offer.header}`}
            >
              <OfferCard
                key={index}
                offerid={offer.id}
                offerImage={offer.image}
                title={offer.header}
                bizLogo={bizData.image}
                area={undefined}
                branch={undefined}
                category={bizData.business.bizType}
                categoryId={bizData.business.bizTypeId}
                offerStatus={offer.status}
                regularPrice={offer.regularPrice}
                offerPrice={offer.offerPrice}
                favCount={offer.favCount}
                slug={bizData._id}
                favourite={offer.favourite}
                onToggleFav={() => toggleFavourite(offer.slug, offer.id)}
                showAdditionalInfo={false}
                bizInfo={bizData}
                bizId={bizData.bizId}
                srvcId={offer.itemId}
                addressCountry={bizData.business.addressCountry}
                campId={offer.campId || undefined}
                duration={offer.duration || 0}
                showBizLogo={false}
                canBook={offer.canBook}
                canEnquire={offer.canEnquire}
                bookBtnTextSTyle={
                  bizData.business.profile.colorScheme.onPrimary
                }
                bookBtnBgStyle={bizData.business.profile.colorScheme.primary}
                bookBtnHoverStyle={
                  bizData.business.profile.colorScheme.primaryLight
                }
                onBookClick={pauseAutoplayTemporarily}
              />

              <meta itemProp="name" content={offer.header} />
              <meta
                itemProp="price"
                content={
                  offer.offerPrice?.toString() || offer.regularPrice?.toString()
                }
              />
              <meta itemProp="priceCurrency" content="INR" />
              <meta
                itemProp="availability"
                content="https://schema.org/InStock"
              />
              <meta
                itemProp="url"
                content={`${getBaseUrl()}/${bizData.slug}?offer=${offer.id}`}
              />
              <meta itemProp="seller" content={bizData.name} />
            </div>
          );
        })}
      </CarouselSlide>
    </ProfileSectionCard>
  );
}