"use client";
import { useState } from "react";
import {
  Chromium,
  Facebook,
  Heart,
  Instagram,
  Locate,
  Mail,
  Phone,
  Youtube,
} from "lucide-react";
import { useEffect } from "react";
import { removeFavourite, toggleFavourite } from "@/lib/services/clientApi";
import { ImgContainer } from "../../ImgContainer";
import { isValidateImageUrl, storeUserAction } from "@/lib/utils/utils";
import { useAuth } from "@/context/AuthContext";
import { UserActionCode } from "@/types/UserAction";
import { WhatsappIcon, Xlogo } from "../../icons/Icons";
import CartDialog from "@/app/(routes)/[slug]/components/CartDialog";
import AppColor from "@/lib/config/AppColors";
import { useRouter } from "next/navigation";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useBizData } from "@/context/BizProviderContext";
import { BizInfo } from "@/types/BizInfo";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { confettiPresets } from "@/lib/utils/confetti";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

export const OwnerInfo = ({ bizData }: { bizData: BizInfo }) => {
  const { isAuthenticated, openLogin } = useAuth();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const isMobile = useMediaQuery(breakpoints.mobile);
  const { bizInfo, setBizData } = useBizData();

  const localBizData = bizInfo ?? bizData;

  const toggleLike = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      openLogin();
      return;
    }

    storeUserAction(bizData.bizId, UserActionCode.LIKE_CC);

    const wasLiked = localBizData.liked;
    const newLikedState = !wasLiked;

    // Trigger confetti only when liking (not unliking)
    if (newLikedState) {
      confettiPresets.heart(e.currentTarget); // Use the preset
    }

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

    try {
      const response = !wasLiked
        ? await toggleFavourite(localBizData.slug)
        : await removeFavourite(localBizData.slug);
      console.log(response);
    } catch (err) {
      console.error(err);

      setBizData((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          liked: wasLiked,
          analytics: {
            ...prev.analytics,
            favCount: wasLiked
              ? (prev.analytics?.favCount ?? 0) - 1
              : (prev.analytics?.favCount ?? 0) + 1,
          },
        };
      });
    }
  };

  const likeText = localBizData.liked ? "Liked & Following" : "Like & Follow";

  const colorScheme = localBizData.business.profile.colorScheme;

  const ownerName = localBizData.ownerInfo?.name ?? localBizData.ogTitle;
  const nameFirstLetter: string =
    ownerName.length > 0 ? ownerName.substring(0, 2).toUpperCase() : "";
  const mainBgColor = localBizData.business.profile.colorScheme.primaryBgLight;
  const actionBorderColor = bizData.business.profile.colorScheme.primaryBgLight;
  const staticBorder = bizData.business.profile.colorScheme.primaryBgLightest;

  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    const avatar = localBizData.ownerInfo?.avatar;
    const gender = localBizData.ownerInfo?.gender || "O";

    if (avatar && isValidateImageUrl(avatar)) {
      setImageUrl(avatar);
    } else {
      setImageUrl(localBizData.business.image);
    }
  }, [localBizData.ownerInfo?.avatar, localBizData.ownerInfo?.gender]);

  const handleOnClick = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleOnMapLocationClick = (address: string) => {
    if (!address) return;

    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address,
    )}`;

    window.open(mapsUrl, "_blank", "noopener,noreferrer");
  };

  const onClose = () => {
    setIsOpen(false);
  };

  const router = useRouter();

  const toggleCartDialog = () => {
    storeUserAction(bizData.bizId, UserActionCode.ENQ_INIT);
    if (isMobile) {
      router.push(`${localBizData.slug}/enquiry`);
    } else {
      setIsOpen(true);
    }
  };

  const businessAddress = [
    localBizData.business?.streetAddress,
    localBizData.business?.addressLocality,
    localBizData.business?.city,
    localBizData.business?.state,
    localBizData.business?.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  const showSocialIcons = [
    localBizData.socialMediaLinks?.fbUrl,
    localBizData.socialMediaLinks?.instaUrl,
    localBizData.socialMediaLinks?.twUrl,
    localBizData.socialMediaLinks?.ytUrl,
    localBizData.socialMediaLinks?.lnUrl,
  ].some((url) => url?.length > 0);

  const contactItems = [
    localBizData.ownerInfo?.email && {
      label: "Email",
      value: localBizData.ownerInfo.email,
      Icon: Mail,
      ariaLabel: `Email ${localBizData.ownerInfo.name || "owner"} of ${localBizData.name}`,
      onClick: () => {
        storeUserAction(bizData.bizId, UserActionCode.MAIL_CC);
        window.open(`mailto:${localBizData.ownerInfo.email}`);
      },
    },
    localBizData.socialMediaLinks?.webUrl && {
      label: "Website",
      value: localBizData.socialMediaLinks.webUrl,
      Icon: Chromium,
      onClick: () => {
        storeUserAction(bizData.bizId, UserActionCode.WEB_CC);
        handleOnClick(localBizData.socialMediaLinks.webUrl);
      },
      ariaLabel: `Visit website of ${localBizData.name} in ${localBizData.city || "Chennai"}`,
    },
    businessAddress && {
      label: "Address",
      value: businessAddress,
      Icon: Locate,
      onClick: () => {
        storeUserAction(bizData.bizId, UserActionCode.LOCATION_CC);
        handleOnMapLocationClick(businessAddress);
      },
      ariaLabel: `View location of ${localBizData.name} on Google Maps`,
    },
  ].filter(Boolean);

  type ActionType = "call" | "whatsapp";

  const actionButtons: {
    label: string;
    icon: any;
    action: ActionType;
    ariaLabel: string;
  }[] = [
    {
      label: "Call",
      icon: Phone,
      action: "call",
      ariaLabel: `Call ${localBizData.ownerInfo?.name || "business owner"} at ${localBizData.ownerInfo?.phone || ""}`,
    },
    {
      label: "Whatsapp",
      icon: WhatsappIcon,
      action: "whatsapp",
      ariaLabel: `Message ${localBizData.ownerInfo?.name || "business owner"} on WhatsApp`,
    },
  ];

  function handleOnClickAction(action: ActionType) {
    if (!isAuthenticated) {
      openLogin();
      return;
    }

    const phone = localBizData.ownerInfo.phone;

    if (action === "call") {
      storeUserAction(bizData.bizId, UserActionCode.CALL_CC);
      window.location.href = `tel:${phone}`;
      return;
    }

    if (action === "whatsapp") {
      storeUserAction(bizData.bizId, UserActionCode.WHATSAPP_CC);
      const message =
        "Hey found you in QTick! would like to enquire about services you offer, Thanks.";

      const encodedMsg = encodeURIComponent(message);

      const whatsappUrl = `https://wa.me/${phone}?text=${encodedMsg}`;

      window.open(whatsappUrl, "_blank");
    }
  }

  const textVars = {
    "--text-color": localBizData.business.profile.colorScheme.onPrimaryBg,
    "--hover-color": localBizData.business.profile.colorScheme.onPrimary,
  } as React.CSSProperties;

  const mainVars = {
    "--bg-color": mainBgColor,
    "--hover-color": localBizData.business.profile.colorScheme.primaryLight,
    borderColor: actionBorderColor,
  } as React.CSSProperties;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  return (
    <>
      <ProfileSectionCard
        id="ownerInfo"
        aria-labelledby="owner-info-heading"
        itemScope
        itemType="https://schema.org/Person"
      >
        {" "}
        <>
          {" "}
          <h2 id="owner-info-heading" className="sr-only">
            Owner & Contact Information for {localBizData.name} in {city}
          </h2>
          <div className="flex flex-col items-center justify-center">
            <ImgContainer
              className="overflow-hidden rounded-full h-[80px] w-[80px]"
              imgClassName="h-full w-full object-cover"
              src={imageUrl}
              alt={`${ownerName || "Owner"} of ${localBizData.name} in ${city}`}
              color={`${colorScheme.onPrimaryBg}`}
              borderColor={colorScheme.primaryLight}
              backgroundColor={colorScheme.primaryBg}
              placeHolderStr={nameFirstLetter}
            />

            {localBizData.ownerInfo?.title && localBizData.ownerInfo?.name && (
              <>
                <p className="mt-3 text-gray-500 text-sm">
                  {localBizData.ownerInfo?.title}
                </p>
                <h3
                  className="font-semibold text-lg leading-tight"
                  itemProp="name"
                >
                  {localBizData.ownerInfo?.name}
                </h3>
              </>
            )}

            <div className="flex flex-wrap gap-3 mt-4 justify-center select-none">
              <button
                onClick={toggleLike}
                className="group px-4 py-2 bg-[var(--bg-color)] text-primary flex flex-row cursor-pointer btn-border-remove border-[0.1px]
                items-center justify-center gap-1 rounded-lg font-medium hover:bg-[var(--hover-color)] hover:text-white transition"
                style={mainVars}
                aria-label={`${likeText} this business`}
                aria-pressed={localBizData.liked}
              >
                <Heart
                  style={
                    {
                      "--border-color": colorScheme.onPrimaryBg,
                      opacity: 0.5,
                    } as React.CSSProperties
                  }
                  className={`w-7 h-7 mr-1 duration-500 ${
                    localBizData.liked
                      ? "fill-red-600 text-red-600 hover:text-white"
                      : "group-hover:fill-red-600 group-hover:text-red-600 text-[--border-color]"
                  } transition-colors duration-100`}
                  aria-hidden="true"
                />
                <span
                  className="font-medium text-[var(--text-color)] group-hover:text-[var(--hover-color)]"
                  style={textVars}
                >
                  {likeText}
                </span>
              </button>
            </div>
          </div>
          {contactItems.length > 0 && (
            <div className="mt-6">
              {contactItems.map((item, idx) => {
                if (!item) return null;
                const { label, value, Icon, onClick, ariaLabel } = item;

                return (
                  <div key={idx} className="flex flex-col">
                    <Divider />
                    <div className="flex flex-row items-start gap-2 py-3">
                      <div
                        className="w-[42px] h-[42px] rounded-lg flex items-center justify-center shrink-0 border-[0.1px]"
                        style={{
                          backgroundColor: mainBgColor,
                          borderColor: staticBorder,
                        }}
                        aria-hidden="true"
                      >
                        <Icon
                          className="w-[42px] h-[20px]"
                          style={{
                            color:
                              localBizData.business.profile.colorScheme
                                .onPrimaryBg,
                          }}
                        />
                      </div>

                      <div className="flex flex-col justify-start items-start text-sm min-w-0 flex-1">
                        <span className="text-gray-500 break-words">
                          {label}
                        </span>
                        <button
                          className="
                          w-full
                          min-w-0
                          text-left
                          bg-transparent border-0 
                          font-medium text-gray-800 tracking-wide 
                          break-words whitespace-normal
                          cursor-pointer hover:underline
                        "
                          onClick={onClick}
                          aria-label={ariaLabel || `${label}: ${value}`}
                        >
                          {value}
                        </button>
                      </div>
                    </div>

                    {idx === contactItems.length - 1 && <Divider />}
                  </div>
                );
              })}

              <div className="w-full flex flex-wrap items-center gap-4 py-3">
                {actionButtons.map((item, index) => {
                  return (
                    <button
                      key={index}
                      onClick={() => handleOnClickAction(item.action)}
                      className="
                      group px-3 py-2 flex-1 rounded-lg btn-border-remove
                      flex items-center justify-center cursor-pointer border-[0.1px]
                      bg-[var(--bg-color)] hover:bg-[var(--hover-color)]
                    "
                      style={mainVars}
                      aria-label={item.ariaLabel}
                    >
                      <item.icon
                        className="
                        w-5 h-5 mr-1.5
                        text-[var(--text-color)]
                        group-hover:text-[var(--hover-color)]
                      "
                        style={textVars}
                      />
                      <span
                        className="
                        font-medium
                        text-[var(--text-color)]
                        group-hover:text-[var(--hover-color)]
                      "
                        style={textVars}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}

                <button
                  onClick={toggleCartDialog}
                  className="
                  group px-3 py-2 flex-1 rounded-lg btn-border-remove
                  flex items-center justify-center cursor-pointer border-[0.1px]
                  bg-[var(--bg-color)] hover:bg-[var(--hover-color)]
                "
                  style={mainVars}
                  aria-label={`Send enquiry to ${localBizData.name}`}
                >
                  <Mail
                    className="
                    w-5 h-5 mr-1.5
                    text-[var(--text-color)]
                    group-hover:text-[var(--hover-color)]
                  "
                    style={textVars}
                  />
                  <span
                    className="
                    font-medium
                    text-[var(--text-color)]
                    group-hover:text-[var(--hover-color)]
                  "
                    style={textVars}
                  >
                    Enquiry
                  </span>
                </button>

                {showSocialIcons && <Divider />}
              </div>
            </div>
          )}
          {showSocialIcons && (
            <div className="flex justify-center gap-4 mt-1 cursor-pointer">
              {localBizData.socialMediaLinks.fbUrl.length > 0 && (
                <button
                  onClick={() => {
                    storeUserAction(bizData.bizId, UserActionCode.FB_CC);
                    handleOnClick(`${localBizData.socialMediaLinks.fbUrl}`);
                  }}
                  className="text-blue-600 socialHoverEffect"
                  aria-label={`Follow ${localBizData.name} on Facebook`}
                >
                  <Facebook className="socialButtonStyle" />
                </button>
              )}
              {localBizData.socialMediaLinks.instaUrl.length > 0 && (
                <button
                  onClick={() => {
                    storeUserAction(bizData.bizId, UserActionCode.INSTA_CC);
                    handleOnClick(`${localBizData.socialMediaLinks.instaUrl}`);
                  }}
                  className="text-pink-500 socialHoverEffect"
                  aria-label={`Follow ${localBizData.name} on Instagram`}
                >
                  <Instagram className="socialButtonStyle" />
                </button>
              )}
              {localBizData.socialMediaLinks.ytUrl.length > 0 && (
                <button
                  onClick={() => {
                    storeUserAction(bizData.bizId, UserActionCode.YOUTUBE_CC);
                    handleOnClick(`${localBizData.socialMediaLinks.ytUrl}`);
                  }}
                  className="text-red-500 socialHoverEffect"
                  aria-label={`Subscribe to ${localBizData.name} on YouTube`}
                >
                  <Youtube className="socialButtonStyle" />
                </button>
              )}
              {localBizData.socialMediaLinks.twUrl.length > 0 && (
                <button
                  onClick={() => {
                    storeUserAction(bizData.bizId, UserActionCode.X_CC);
                    handleOnClick(`${localBizData.socialMediaLinks.twUrl}`);
                  }}
                  className="socialHoverEffect"
                  aria-label={`Follow ${localBizData.name} on X`}
                >
                  <Xlogo iconClass="socialButtonStyle" size={""} />
                </button>
              )}
            </div>
          )}{" "}
        </>
      </ProfileSectionCard>

      {isOpen && (
        <CartDialog
          bizId={localBizData.bizId}
          countryCode={localBizData.business.addressCountry}
          open={isOpen}
          onClose={onClose}
          enqSpecific={true}
          slugName={localBizData.slugName || localBizData.slug}
          colorScheme={localBizData.business.profile.colorScheme}
          canBook={localBizData.allowBooking}
          requiresPayment={localBizData.features?.requiresPayment ?? true}
        />
      )}
    </>
  );
};

const Divider = () => {
  return (
    <div className="w-full bg-gray-200 h-px rounded-xl origin-center px-4"></div>
  );
};
