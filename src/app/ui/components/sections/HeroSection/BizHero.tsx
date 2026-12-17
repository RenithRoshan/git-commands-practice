"use client";
import { BizInfo } from "@/types/BizInfo";
import { MapPin } from "lucide-react";
import { getBizTypeIcon } from "@/enums";
import React, { useEffect, useState } from "react";
import { BizMediaProps } from "@/types/BizMediaProps";
import SpecialityTagsClient from "../SpecialityTagSection/SpecialityTagClient";
import { isValidateImageUrl, storeUserAction } from "@/lib/utils/utils";
import { CustomTooltip } from "@/lib/utils/CustomToolTip";
import useMediaQuery from "@mui/material/useMediaQuery";
import { UserActionCode } from "@/types/UserAction";
import { useRouter } from "next/navigation";
import CartDialog from "@/app/(routes)/[slug]/components/CartDialog";
import { useBizData } from "@/context/BizProviderContext";
import { breakpoints } from "@/lib/hooks/useMediaQuery";
import { ImgContainer } from "../../ImgContainer";
import { ShareButton, MailIconButton } from "../../BusinessCard/ShareButton";
import { BookMarkButton } from "../../BusinessCard/Grid/Header/BookMarkButton";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { CarouselSlide } from "../../CarouselSlide";
import Image from "@/app/ui/components/FallbackImage";
import { ImgContainerWithBlurLoader } from "../../ImgContainerWithBlurLoader";
import AppColor from "@/lib/config/AppColors";
import { getLuminanceColor, hexToRgb } from "@/lib/utils/helpers";

interface HeroProps {
  id: string;
  bizData: BizInfo;
  bannerImagesWithBlur: BizMediaProps[];
}

// function Bizheader({ ogTitle }: { ogTitle: string }) {
//   return (
//     <h1 className="text-2xl md:text-4xl font-semibold -tracking-wide">
//       {ogTitle}
//     </h1>
//   );
// }

// function Bizdetail({ bizData, businessMinAddress, businessAddress }) {
//   const bizTypeId = bizData.business.bizTypeId;
//   const businessType = bizData.seoSchema.type;
//   const BiZTypeIcon = getBizTypeIcon(bizTypeId);
//   const landmark = bizData.landmark;

//   // SEO Note:
//   // We explicitly removed the `avgRating` review UI element from this client-rendered banner.
//   // Instead, the true Review Authority SEO signal is structurally housed inside
//   // `src/app/(routes)/[slug]/reviews/page.tsx` as a natively server-rendered
//   // `<div className="sr-only">` anchor string. This ensures 100% crawlability
//   // without disrupting the clean UI presentation below.
//   const reviews = bizData.reviews || [];

//   return (
//     <div className="flex flex-col items-start gap-1 mb-1">
//       <div className="flex flex-col items-start gap-1 md:flex-row md:gap-4 mb-0.5">
//         {/* Category */}
//         <div className="flex items-center gap-1">
//           {React.createElement(BiZTypeIcon as React.ElementType, {
//             className: "w-4 h-4",
//             "aria-hidden": "true",
//           })}
//           <span className="font-medium text-xs md:text-base">{businessType}</span>
//         </div>
//         {/* Location */}
//         <CustomTooltip content={`${businessAddress}`} position="bottom">
//           <div
//             className="flex items-center gap-1 cursor-pointer"
//             aria-label={`Business location: ${businessMinAddress}`}
//           >
//             <MapPin className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
//             <span className="font-medium text-xs md:text-base line-clamp-2">
//               {businessMinAddress.trim()}.
//             </span>
//           </div>
//         </CustomTooltip>
//       </div>
//     </div>
//   );
// }

// export default function BizHero({
//   id,
//   bizData,
//   bannerImagesWithBlur,
// }: HeroProps) {
//   const colorScheme = bizData.business.profile.colorScheme;
//   const ownerName = bizData.ownerInfo?.name ?? bizData.ogTitle;
//   const nameFirstLetter: string =
//     ownerName.length > 0 ? ownerName.substring(0, 2).toUpperCase() : "";
//   const [localBizData, setLocalBizData] = useState(bizData);
//   const router = useRouter();
//   const [isOpen, setIsOpen] = useState<boolean>(false);
//   const isMobile = useMediaQuery(breakpoints.mobile);
//   const { bizInfo, setBizData } = useBizData();

//   const image1 = bizData?.banner?.images?.[0] || null;
//   const image2 = bizData?.banner?.images?.[1] || image1;
//   const bgColor = colorScheme?.primaryBgLight;
//   const onBgColor = colorScheme?.onPrimaryBg;
//   const heroTextColor = colorScheme.bizFontColor;

// const businessMinAddress = [
//     bizData.landmark,
//     bizData.business?.addressLocality,
//     bizData.business?.city,
//   ]
//     .filter(Boolean)
//     .join(", ");

//   const businessAddress = [
//     bizData.business?.streetAddress,
//     bizData.business?.addressLocality,
//     bizData.business?.city,
//     bizData.business?.state,
//     bizData.business?.postalCode,
//   ]
//     .filter(Boolean)
//     .join(", ");

//   const city =
//     bizData.business.city ||
//     bizData.business.addressLocality ||
//     DEFAULT_LOCATION.city;
//   const category = bizData.bizType || "Business Services";

//   useEffect(() => {
//     if (bizInfo && bizInfo.slug === bizData.slug) {
//       setLocalBizData(bizInfo);
//     }
//   }, [bizInfo, bizData.slug]);

//   const toggleFavourite = () => {
//     setBizData((prev) => {
//       if (!prev) return prev;

//       return {
//         ...prev,
//         liked: !prev.liked,
//         analytics: {
//           ...prev.analytics,
//           favCount: prev.liked
//             ? (prev.analytics?.favCount ?? 0) - 1
//             : (prev.analytics?.favCount ?? 0) + 1,
//         },
//       };
//     });
//   };

//   const toggleCartDialog = () => {
//     storeUserAction(bizData.bizId, UserActionCode.ENQ_INIT);
//     if (isMobile) {
//       router.push(`${bizData.slug}/enquiry`);
//     } else {
//       setIsOpen(true);
//     }
//   };

//   const onClose = () => {
//     setIsOpen(false);
//   };

//   return (
//     <>
//       {bizData?.banner?.images?.length > 0 && (
//         <div className="pt-[50px] md:pt-[64px]">
//           <section
//             id={id}
//             className="biz-hero-section"
//             aria-labelledby="biz-hero-title"
//           >
//             <div className="absolute inset-0">
//               <CarouselSlide showDots={false} className="h-full">
//                 {bannerImagesWithBlur.map((image, index) => (
//                   <img
//                     key={index}
//                     src={image.url}
//                     alt={`${bizData.name} – ${category} in ${city} – banner image`}
//                     className="w-full h-full object-fill"
//                   />
//                 ))}
//               </CarouselSlide>
//             </div>

//             <div className="content">
//               <div className="info">
//                 <div className="flex flex-row items-end sm:items-center gap-2 w-full min-w-0">
//                   {/* Logo - Smaller on mobile/tablet */}
//                   <div className="image flex-shrink-0">
//                     <ImgContainer
//                       className="h-full w-full overflow-hidden"
//                       imgClassName="h-full w-full rounded-lg object-cover"
//                       src={bizData.business.image}
//                       alt={`${bizData.name}`}
//                       color={`${colorScheme.onPrimaryBg}`}
//                       borderColor={colorScheme.primaryLight}
//                       backgroundColor={colorScheme.primaryBg}
//                       placeHolderStr={nameFirstLetter}
//                     />
//                   </div>

//                   <div
//                     className="flex flex-col justify-center gap-0.5 md:gap-2 min-w-0 flex-1 overflow-hidden w-8"
//                     style={{ color: heroTextColor }}
//                   >
//                     <div className="hidden sm:flex flex-col">
//                       <Bizheader ogTitle={bizData.ogTitle} />
//                       <Bizdetail
//                         bizData={bizData}
//                         businessAddress={businessAddress}
//                         businessMinAddress={businessMinAddress}
//                       />
//                     </div>

//                     <SpecialityTagsClient bizData={bizData} />
//                   </div>
//                   <div className="flex flex-col lg:flex-row gap-2 ml-2 flex-shrink-0">
//                     <BookMarkButton
//                       userAction={UserActionCode.LIKE_CC}
//                       customheartClass="md:w-[22px] md:h-[22px]"
//                       customButtonClass="border border-white/20 md:w-[40px] md:h-[40px]"
//                       viewType="grid"
//                       absolute={false}
//                       slug={localBizData.slug}
//                       onToggleFav={() => toggleFavourite()}
//                       textColor="text-white"
//                       favourite={localBizData.liked}
//                       aria-label={`Like or unlike ${bizData.name}`}
//                       bizId={bizData.bizId}
//                     />
//                     <ShareButton
//                       bizId={bizData.bizId}
//                       userAction={UserActionCode.SHARE_CC}
//                       iconClass={"w-[22px] h-[22px]"}
//                       className="bg-white/30 backdrop-blur-sm p-2 rounded-full text-white border border-white/20 hover:bg-white cursor-pointer hover:text-gray-500 flex items-center justify-center w-[34px] h-[34px] md:w-[40px] md:h-[40px]"
//                       title={bizData.ogTitle}
//                       message={`Check out ${bizData.ogUrl}!`}
//                       shareUrl={bizData.ogUrl}
//                       aria-label={`Share ${bizData.name} profile`}
//                     />
//                     <MailIconButton
//                       iconClass={"w-[22px] h-[22px]"}
//                       className="group bg-white/30 backdrop-blur-sm p-2 text-white rounded-full border border-white/20 hover:bg-white cursor-pointer hover:text-gray-500 flex items-center justify-center w-[34px] h-[34px] md:w-[40px] md:h-[40px]"
//                       onClick={toggleCartDialog}
//                       aria-label={`Enquire or book with ${bizData.name}`}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </section>
//           <div
//             className="flex sm:hidden flex-row gap-2 py-2 px-2 border-b-[1px] border-gray-300"
//             style={{ backgroundColor: bgColor }}
//           >
//             <div className="w-[48px] h-[48px] rounded-lg ring ring-gray-300 backdrop-blur-md flex-shrink-0">
//               <ImgContainer
//                 className="h-full w-full overflow-hidden"
//                 imgClassName="h-full w-full rounded-lg object-cover"
//                 src={bizData.business.image}
//                 alt={`${bizData.name}`}
//                 color={`${colorScheme.onPrimaryBg}`}
//                 borderColor={colorScheme.primaryLight}
//                 backgroundColor={colorScheme.primaryBg}
//                 placeHolderStr={nameFirstLetter}
//               />
//             </div>
//             <div
//               className="flex flex-col justify-center gap-1.5"
//               style={{ color: onBgColor }}
//             >
//               <h1 className="text-lg leading-none font-semibold -tracking-wide">
//                 {bizData.ogTitle}
//               </h1>
//               <CustomTooltip content={`${businessAddress}`} position="bottom">
//                 <div
//                   className="flex items-center gap-1 cursor-pointer"
//                   aria-label={`Business location: ${businessMinAddress}`}
//                 >
//                   <MapPin
//                     className="w-4 h-4 flex-shrink-0"
//                     aria-hidden="true"
//                   />
//                   <span className="font-medium text-xs md:text-base line-clamp-2">
//                     {businessMinAddress.trim()}.
//                   </span>
//                 </div>
//               </CustomTooltip>
//             </div>
//           </div>
//         </div>
//       )}

//       {isOpen && (
//         <CartDialog
//           bizId={bizData.bizId}
//           countryCode={bizData.business.addressCountry}
//           open={isOpen}
//           onClose={() => onClose()}
//           enqSpecific={true}
//           slugName={bizData.slugName || bizData.slug}
//           colorScheme={bizData.business.profile.colorScheme}
//           canBook={bizData.allowBooking}
//         />
//       )}
//     </>
//   );
// }

function BizDetailFooter({ bizData }: { bizData: BizInfo }) {
  const colorSchemeData = bizData.business.profile.colorScheme;
  const onBgColor = colorSchemeData?.onPrimaryBg;
  const backgroundColor = colorSchemeData?.primaryBgLight;
  const logoBorderColor = colorSchemeData?.primaryBg;

  const BizTypeIcon = getBizTypeIcon(bizData.business.bizTypeId);
  const businessType = bizData.seoSchema.type;

  const ownerName = bizData.ownerInfo?.name ?? bizData.ogTitle;

  const nameFirstLetter: string =
    ownerName.length > 0 ? ownerName.substring(0, 2).toUpperCase() : "";

  const image1 = bizData?.banner?.images?.[0] || null;
  const image2 = bizData?.banner?.images?.[1] || image1;
  const heroTextColor = colorSchemeData.bizFontColor!;

  const bgColor = getLuminanceColor(colorSchemeData.bizFontColor!);

  const businessMinAddress = [
    bizData.landmark,
    bizData.business?.addressLocality,
    bizData.business?.city,
  ]
    .filter(Boolean)
    .join(", ");

  const businessAddress = [
    bizData.business?.streetAddress,
    bizData.business?.addressLocality,
    bizData.business?.city,
    bizData.business?.state,
    bizData.business?.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    // wrapper div
    <div className="bg-white">
      <div
        className="flex flex-row gap-2 md:gap-4 py-2 px-2 bg-[var(--bg-color)] md:px-4 border-b-[1px] border-[var(--border-color)]"
        style={
          {
            "--bg-color": backgroundColor,
            "--border-color": colorSchemeData.primaryMidTone,
          } as React.CSSProperties
        }
      >
        <div
          className="w-[56px] h-[56px] md:w-[96px] md:h-[96px] rounded-lg ring ring-[var(--border-color)] backdrop-blur-md flex-shrink-0"
          style={{ "--border-color": logoBorderColor } as React.CSSProperties}
        >
          <ImgContainer
            className="h-full w-full overflow-hidden"
            imgClassName="h-full w-full rounded-lg object-cover"
            src={bizData.business.image}
            alt={`${bizData.name}`}
            color={`${colorSchemeData.onPrimaryBg}`}
            borderColor={colorSchemeData.primaryLight}
            backgroundColor={colorSchemeData.primaryBg}
            placeHolderStr={nameFirstLetter}
          />
        </div>
        <div
          className="flex flex-col justify-center"
          style={{ color: onBgColor }}
        >
          <h1 className="text-lg md:text-3xl leading-none font-semibold -tracking-wide mb-[1px] md:mb-0">
            {bizData.ogTitle}
          </h1>
          <div className="flex flex-col gap-0.5 md:gap-1">
            <div className="flex flex-row items-center gap-4">
              <div className="hidden md:flex items-center gap-1">
                {React.createElement(BizTypeIcon as React.ElementType, {
                  className: "w-4 h-4",
                  "aria-hidden": "true",
                })}
                <span className="font-medium text-xs md:text-base">
                  {businessType}
                </span>
              </div>
              <CustomTooltip content={`${businessAddress}`} position="bottom">
                <div
                  className="flex items-center gap-1 cursor-pointer"
                  aria-label={`Business location: ${businessMinAddress}`}
                >
                  <MapPin
                    className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-xs md:text-base line-clamp-2">
                    {businessMinAddress.trim()}.
                  </span>
                </div>
              </CustomTooltip>
            </div>
            <SpecialityTagsClient bizData={bizData} bgColor={logoBorderColor} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionButtons({
  bizData,
  setIsOpen,
}: {
  bizData: BizInfo;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const router = useRouter();
  const [localBizData, setLocalBizData] = useState(bizData);
  const { bizInfo, setBizData } = useBizData();

  const colorSchemeData = bizData.business.profile.colorScheme;
  const heroTextColor = colorSchemeData.bizFontColor;
  const bgColor = getLuminanceColor(colorSchemeData.bizFontColor);

  const isMobile = useMediaQuery(breakpoints.mobile);

  const styleVars = {
    "--hover-color": bgColor,
    "--bg-color": hexToRgb(bgColor),
    "--text-color": heroTextColor,
  } as React.CSSProperties;

  useEffect(() => {
    if (bizInfo && bizInfo.slug === bizData.slug) {
      setLocalBizData(bizInfo);
    }
  }, [bizInfo, bizData.slug]);

  const toggleFavourite = () => {
    setBizData((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        liked: !prev.liked,
        analytics: {
          ...prev.analytics,
          favCount: prev.liked
            ? (prev.analytics?.favCount ?? 0) - 1
            : (prev.analytics?.favCount ?? 0) + 1,
        },
      };
    });
  };

  const toggleCartDialog = () => {
    storeUserAction(bizData.bizId, UserActionCode.ENQ_INIT);
    if (isMobile) {
      router.push(`${bizData.slug}/enquiry`);
    } else {
      setIsOpen(true);
    }
  };

  return (
    <div
      className="flex flex-col lg:flex-row items-end lg:justify-end gap-2 ml-2 flex-shrink-0 w-full"
      style={{
        color: heroTextColor,
      }}
    >
      <BookMarkButton
        userAction={UserActionCode.LIKE_CC}
        customheartClass="md:w-[22px] md:h-[22px]"
        customButtonClass={`border border-white/20 md:w-[40px] md:h-[40px]`}
        textColor={`${heroTextColor}`}
        viewType="grid"
        absolute={false}
        slug={localBizData.slug}
        onToggleFav={() => toggleFavourite()}
        favourite={localBizData.liked}
        aria-label={`Like or unlike ${bizData.name}`}
        bizId={bizData.bizId}
        styleVars={styleVars}
      />
      <ShareButton
        bizId={bizData.bizId}
        userAction={UserActionCode.SHARE_CC}
        iconClass={"w-[22px] h-[22px]"}
        className={`bg-[rgb(var(--bg-color)/0.3)] backdrop-blur-sm p-2 rounded-full  border border-white/20 
        cursor-pointer flex items-center justify-center w-[34px] h-[34px] md:w-[40px] md:h-[40px] 
        hover:bg-[var(--hover-color)]
        hover:text-[var(--text-color)]`}
        styleName={styleVars}
        title={bizData.ogTitle}
        message={`Check out ${bizData.ogUrl}!`}
        shareUrl={bizData.ogUrl}
        aria-label={`Share ${bizData.name} profile`}
      />
      <MailIconButton
        iconClass={"w-[22px] h-[22px]"}
        className={`bg-[rgb(var(--bg-color)/0.3)] backdrop-blur-sm p-2 rounded-full  border border-white/20 
        cursor-pointer flex items-center justify-center w-[34px] h-[34px] md:w-[40px] md:h-[40px] 
        hover:bg-[var(--hover-color)] hover:text-[var(--text-color)]`}
        styleName={styleVars}
        onClick={toggleCartDialog}
        aria-label={`Enquire or book with ${bizData.name}`}
      />
    </div>
  );
}

export default function BizHero({
  id,
  bizData,
  bannerImagesWithBlur,
}: HeroProps) {
  const colorScheme = bizData.business.profile.colorScheme;
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const image1 = bizData?.banner?.images?.[0] || null;
  const image2 = bizData?.banner?.images?.[1] || image1;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const category = bizData.bizType || "Business Services";

  const onClose = () => {
    setIsOpen(false);
  };

  console.log("Bizdata :", bizData);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <>
      {bizData?.banner?.images?.length > 0 && (
        <div className="pt-[50px] md:pt-[64px]">
          <section
            id={id}
            className="biz-hero-section"
            aria-labelledby="biz-hero-title"
          >
            <CarouselSlide showDots={false} className="absolute inset-0">
              {bannerImagesWithBlur.map((image, index) => (
                <div className="relative" key={index}>
                  <Image
                    key={index}
                    src={image.url}
                    alt={`${bizData.name} – ${category} in ${city} – banner image`}
                    width={1600}
                    height={700}
                    sizes="(max-width: 768px) 100vw, 1600px"
                    className="aspect-[16/7] md:aspect-[3/1]"
                    style={{
                      width: "100%",
                      height: "auto",
                      objectFit: "cover",
                    }}
                    priority
                    placeholder="blur"
                    blurDataURL={
                      image.preview ||
                      image.thumbnail ||
                      image.blurredDataUrl ||
                      image.url
                    }
                    onLoadingComplete={() => {
                      console.log("Image fully loaded");
                      setIsImageLoaded(true);
                    }}
                  />

                  {/* Optional: Show loading indicator while blur is visible */}
                  {!isImageLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                      <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              ))}
            </CarouselSlide>

            <div className="content">
              <div className="info">
                <ActionButtons bizData={bizData} setIsOpen={setIsOpen} />
              </div>
            </div>
          </section>
          <BizDetailFooter bizData={bizData} />
        </div>
      )}

      {isOpen && (
        <CartDialog
          bizId={bizData.bizId}
          countryCode={bizData.business.addressCountry}
          open={isOpen}
          onClose={() => onClose()}
          enqSpecific={true}
          slugName={bizData.slugName || bizData.slug}
          colorScheme={bizData.business.profile.colorScheme}
          canBook={bizData.allowBooking}
          requiresPayment={bizData.features?.requiresPayment ?? true}
        />
      )}
    </>
  );
}
