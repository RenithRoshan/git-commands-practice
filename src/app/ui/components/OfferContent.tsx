"use client";

import AppImages from "@/lib/config/AppImages";
import { ImgContainer } from "./ImgContainer";
import AppColor from "@/lib/config/AppColors";
import { useEffect, useState } from "react";
import { CampaignProps } from "@/types/CampaignProps";
import { useRouter } from "next/navigation";
import { extractBodyHTML } from "@/lib/utils/helpers";
import Spinner from "./Spinner";
import { BizInfo } from "@/types/BizInfo";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { CustomButton, CustomBorderButton } from "./alert/CustomButton";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

interface OfferContentProps {
  bizData: BizInfo;
  slug?: string;
  campId?: number;
  couponCode?: string;
  onClose?: () => void; // optional
}

export default function OfferContent({
  bizData,
  slug,
  campId,
  couponCode = "",
  onClose,
}: OfferContentProps) {
  const isMobile = useMediaQuery(breakpoints.mobile);

  const [displayOffer, setDisplayOffer] = useState<CampaignProps | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!slug || !campId) return;
    fetchAndTrackOffer();
  }, [slug, campId]);

  const fetchAndTrackOffer = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (couponCode) params.append("couponCode", couponCode);
      params.append("od", "true");
      params.append("slug", slug ?? "");
      params.append("campId", campId?.toString() ?? "");

      const res = await fetch(`/api/campaign/view?${params.toString()}`, {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to load offer");

      const data = await res.json();
      if (!data.success || !data.data) throw new Error("Invalid offer data");

      setDisplayOffer(data.data);
    } catch (err: any) {
      setError(err.message || "Failed to load offer");
    } finally {
      setLoading(false);
    }
  };

  const handleBook = () => {
    if (!displayOffer) return;
    storeUserAction(bizData.bizId, UserActionCode.OFFER_BOOK_INIT);

    router.push(
      `/${slug}?oid=${displayOffer.offerId}&roi=${displayOffer.roiId}`,
      { scroll: false },
    );

    onClose?.();
  };

  const handleEnquiry = () => {
    if (!displayOffer) return;
    storeUserAction(bizData.bizId, UserActionCode.OFFER_ENQ_INIT);

    router.push(
      `/${slug}?oid=${displayOffer.offerId}&roi=${displayOffer.roiId}&enq=open`,
      { scroll: false },
    );

    onClose?.();
  };

  const handleClose = () => {
    if (onClose) onClose();
    else router.back();
  };

  return (
    <div
      className={`w-full flex items-center justify-center flex-col flex-1 min-h-0 h-full`}
    >
      {loading ? (
  <OfferUIShimmer bizData={bizData} isMobile={isMobile} />
) : displayOffer ? (
        <OfferUI
          bizData={bizData}
          displayOffer={displayOffer}
          isMobile={isMobile}
          onClose={handleClose}
          onBook={handleBook}
          onEnquiry={handleEnquiry}
        />
      ) : error ? (
        <div className="text-center py-12 text-red-600">
          {error || "Offer not available"}
        </div>
      ) : null}
    </div>
  );

  function OfferUI({
    bizData,
    displayOffer,
    isMobile,
    onClose,
    onBook,
    onEnquiry,
  }: {
    bizData: BizInfo;
    displayOffer: CampaignProps;
    isMobile: boolean;
    onClose: () => void;
    onBook: () => void;
    onEnquiry: () => void;
  }) {
    if (!displayOffer.offerInfo) {
      return (
        <div className="text-center py-12 text-red-600">
          Offer details not available
        </div>
      );
    }
    const percentageCal =
      ((displayOffer.offerInfo?.offerPrice ?? 0) /
        displayOffer.offerInfo?.regularPrice) *
      100;
    const gradientStyle = {
      background: `linear-gradient(
        to right,
        ${bizData.business.profile.colorScheme.primary},
        ${bizData.business.profile.colorScheme.primaryBg}
      )`,
    };
    const btnBg =
      bizData.business.profile.colorScheme?.primary ?? AppColor.primary;
    const btnTextColor =
      bizData.business.profile.colorScheme?.onPrimary ?? AppColor.white;
    const btnHover = bizData.business.profile.colorScheme.primaryLight;
    return (
      <div className="w-full h-full flex flex-col min-h-0">
        {/* Main Card */}
        <div
          className={`bg-white rounded-2xl overflow-hidden shadow-2xl border border-orange-100 flex flex-col flex-1 min-h-0`}
        >
          {/* Header with gradient background */}
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <div
              className="bg-gradient-to-rpx-6 py-8 text-center"
              style={gradientStyle}
            >
              <h1 className="text-4xl font-bold text-white drop-shadow-lg">
                {displayOffer.offerInfo.header}
              </h1>
              <div className="h-1 w-20 bg-white/30 mx-auto mt-3 rounded-full"></div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-10">
              {/* Image Container */}
              <div className="flex justify-center -mt-16 mb-4">
                <div className="relative w-full max-w-[90%]">
                  {/* Glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-300 to-pink-300 rounded-2xl blur-xl opacity-30" />

                  {/* Image wrapper */}
                  <div
                    className={`relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-gray-100 w-full ${!isMobile && "h-[clamp(240px,65vh,700px)]"}`}
                  >
                    <ImgContainer
                      className="w-full h-full"
                      imgClassName="w-full h-full object-fill"
                      src={displayOffer.offerInfo.image || AppImages.offer}
                      alt={displayOffer.offerInfo.header}
                      placeHolderStr={displayOffer.offerInfo.header
                        .substring(0, 2)
                        .toUpperCase()}
                      color="#3B82F6"
                      backgroundColor="#EBF4FF"
                      borderColor={undefined}
                    />
                  </div>
                </div>
              </div>

              {/* Price Section */}
              <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl p-6 text-center border-2 border-dotted border-orange-200">
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
                  Special Price
                </p>
                <div className="flex items-center justify-center gap-3 mb-2">
                  <span className="line-through text-xl text-gray-400 font-medium">
                    {bizData.business.priceCurrency}
                    {displayOffer.offerInfo.regularPrice}
                  </span>
                  <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-pink-600">
                    {bizData.business.priceCurrency}
                    {displayOffer.offerInfo.offerPrice?.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-green-600 font-semibold">
                  {`${percentageCal.toFixed(0)}% OFF`}
                </p>
              </div>

              {/* Services List */}
              {/* <div className="bg-white border-2 border-orange-200 rounded-2xl p-5">
                <div className="space-y-2 text-gray-700 font-semibold text-sm">
                  {['Wax', 'D-Tan', 'Haircut', 'Any Facial', 'Hand Polishing'].map((service, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-orange-400 to-pink-400 flex items-center justify-center flex-shrink-0">
                        <Check size={14} className="text-white" />
                      </div>
                      <span>{service}</span>
                    </div>
                  ))}
                </div>
              </div> */}

              {/* Bonus Offer */}
              {/* <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 rounded-lg p-4">
                <p className="text-sm font-bold text-green-700 mb-1">🎁 Bonus Offer</p>
                <p className="text-xs text-green-600">
                  Buy this package 4 times and <span className="font-bold text-green-700">Get Hair Spa Absolutely FREE</span>
                </p>
              </div> */}

              {displayOffer.offerInfo.details && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <div
                    className={`text-gray-600 h-auto overflow-y-auto scrollbar-hide`}
                    dangerouslySetInnerHTML={{
                      __html: extractBodyHTML(displayOffer.offerInfo.details),
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          {/* CTA Buttons */}
          <div className="sticky bottom-0 flex flex-col items-center gap-3 p-4">
            <div className="flex w-full gap-3">
              <CustomButton
                btnBgStyle={btnBg}
                btnTextSTyle={btnTextColor}
                btnHoverStyle={btnHover}
                children={"Enquiry"}
                onClick={onEnquiry}
                className="flex-1 py-3"
              />
              {bizData.allowBooking && (
                <CustomButton
                  btnBgStyle={btnBg}
                  btnTextSTyle={btnTextColor}
                  btnHoverStyle={btnHover}
                  children={"Book"}
                  onClick={onBook}
                  className="flex-1 py-3"
                />
              )}
            </div>
            {/* <CustomBorderButton
              children={"Close"}
              onClick={onClose}
              bookBtnBgStyle={AppColor.white}
              className="min-w-40 py-2 rounded-lg border-2 hover:bg-gray-50 font-bold text-gray-700 "
            /> */}
          </div>
        </div>
      </div>
    );
  }
}


function OfferUIShimmer({ bizData, isMobile }) {
  const gradientStyle = {
      background: `linear-gradient(
        to right,
        ${bizData.business.profile.colorScheme.primary},
        ${bizData.business.profile.colorScheme.primaryBg}
      )`,
    };
  return (
    <div className="w-full h-full flex flex-col min-h-0 overflow-hidden">
      <div className="rounded-2xl overflow-hidden shadow-2xl border border-orange-100 flex flex-col flex-1 min-h-0 relative">

        {/* Animated background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-72 h-72 bg-orange-200/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-pink-200/30 rounded-full blur-3xl animate-pulse" />
        </div>

        <div className="relative flex-1 overflow-y-auto scrollbar-hide">

          {/* Premium Header */}
          <div className="relative overflow-hidden">
            <div
              className="h-32 bg-gradient-to-rpx-6 py-8 text-center"
              style={gradientStyle}
            />

            {/* floating shine */}
            <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.4),transparent)] animate-shimmer" />

            {/* title skeleton */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Skeleton
                height={32}
                width={150}
                borderRadius={8}
                baseColor="rgba(255,255,255,0.25)"
                highlightColor="rgba(255,255,255,0.6)"
              />
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 -mt-8 relative z-10">

            {/* Image Card */}
            <div className="relative mx-auto w-full max-w-[90%]">

              {/* Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-300 to-pink-300 rounded-2xl blur-2xl opacity-30 animate-pulse" />

              <div
                className={`relative overflow-hidden rounded-2xl border-[4px] border-white shadow-2xl ${
                  !isMobile
                    ? "h-[clamp(260px,60vh,720px)]"
                    : "h-72"
                  }`}
              >
                {/* shimmer moving layer */}
                <div className="absolute inset-0 bg-gray-200" />
                <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.7),transparent)] animate-shimmer" />
               </div>
            </div>

            {/* Price Card */}
            <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl p-6 text-center border-2 border-dotted border-orange-200">

              {/* shine */}
              <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.8),transparent)] animate-shimmer" />

              <div className="relative flex flex-col items-center gap-4">
                <Skeleton height={28} width={130} />

                <div className="flex items-end gap-4">
                  <Skeleton height={28} width={90} />
                  <Skeleton height={28} width={90} />
                </div>

                <Skeleton height={20} width={80} />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="sticky bottom-0 flex flex-col items-center gap-3 p-4">
          <div className="flex items-center gap-4">
            <Skeleton height={44} width={150} />
            <Skeleton height={44} width={150} />
          </div>
        </div>
      </div>
    </div>
  );
}

