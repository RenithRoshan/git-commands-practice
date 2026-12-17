"use client";
import Image from "@/app/ui/components/FallbackImage";
import { MapPin } from "lucide-react";
import AppImages from "@/lib/config/AppImages";
import FooterInfo from "../../FooterInfo";
import { getBizTypeIcon } from "@/enums";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/cart_context";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { OfferStatus } from "./OfferStatus";
import { dispatchBookingEvent } from "@/lib/utils/bookingEventBus";
import { BizInfo } from "@/types/BizInfo";
import ShareButtonWithTooltip from "../../ShareButtonWithTooltip";
import { CustomButton } from "../../alert/CustomButton";
import { useTransition } from "react";

type OfferCardProps = {
  offerid: number;
  bizName?: string;
  offerImage: string;
  bizLogo: string;
  area?: string;
  branch?: string;
  category: string;
  categoryIcon?: string;
  offerStatus: string;
  regularPrice: number;
  offerPrice?: number;
  favCount?: number;
  slug: string;
  favourite: boolean;
  onToggleFav: () => void;
  campId: any;
  duration?: number;
  title: string;
  categoryId?: string;
  bizInfo?: BizInfo;
  srvcId?: number;
  bizId?: number;
  addressCountry?: string;
  showAdditionalInfo?: boolean;
  offerDescription?: string;
  showShare?: boolean;
  showBizLogo?: boolean;
  canBook: boolean;
  canEnquire: boolean;
  bookBtnBgStyle?: string;
  bookBtnHoverStyle?: string;
  bookBtnTextSTyle?: string;
  index?: number;
  onBookClick?: () => void;
};

interface DiscountInfoProps {
  showShare: boolean;
  title: string;
  message: string;
  shareUrl: string;
  offerPrice: number | undefined;
  regularPrice: number;
  book: () => void;
  enquire: () => void;
  canBook: boolean;
  canEnquire: boolean;
  bookBtnBgStyle?: string;
  bookBtnHoverStyle?: string;
  bookBtnTextSTyle?: string;
  isBooking?: boolean;
  bizId?: number;
}

const DiscountInfo = ({
  bizId = 0,
  offerPrice,
  regularPrice,
  book,
  enquire,
  showShare,
  title,
  message,
  shareUrl,
  canBook,
  canEnquire,
  bookBtnBgStyle,
  bookBtnHoverStyle,
  bookBtnTextSTyle,
  isBooking,
}: DiscountInfoProps) => {
  return (
    <div className="px-2 py-3 bg-white border-t border-gray-100 cursor-pointer">
      <div className="row-vCenter-hBetween">
        <div className="row-center">
          <Image
            src={AppImages.offer}
            alt="Discount or special offer icon"
            width={24}
            height={24}
            className="w-6 h-6 mr-1.5"
          />
          <p className="font-semibold text-md mr-2 text-gray-900">
            ₹{offerPrice}
          </p>
          <p className="line-through text-gray-500 text-md">₹{regularPrice}</p>
        </div>

        <div className="flex flex-row gap-2 justify-center items-center bg-white">
          {canBook && (
            <CustomButton
              disabled={isBooking}
              children={isBooking ? "Booking..." : "Book Now"}
              onClick={(e) => {
                e.stopPropagation();
                book();
              }}
              btnTextSTyle={bookBtnTextSTyle}
              btnBgStyle={bookBtnBgStyle}
              btnHoverStyle={bookBtnHoverStyle}
            />
          )}
          {canEnquire && (
            <CustomButton
              children={"Enquire"}
              onClick={(e) => {
                e.stopPropagation();
                enquire();
              }}
              btnBgStyle={bookBtnBgStyle}
              btnHoverStyle={bookBtnHoverStyle}
            />
          )}
          {showShare && (
            <div className="pt-2">
              <ShareButtonWithTooltip
                bizId={bizId}
                title={title}
                message={message}
                shareUrl={shareUrl}
                iconSize={5}
                userAction={UserActionCode.OFFER_SHARE}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export function OfferCard({
  bizId = 0,
  offerid,
  campId,
  title,
  offerImage,
  bizLogo,
  area,
  branch,
  category,
  categoryId,
  offerStatus,
  regularPrice,
  offerPrice,
  favCount,
  slug,
  favourite,
  onToggleFav,
  showAdditionalInfo = true,
  showShare = true,
  showBizLogo = true,
  canBook,
  canEnquire,
  bookBtnBgStyle,
  bookBtnHoverStyle,
  bookBtnTextSTyle,
  index = 999,
  onBookClick,
}: OfferCardProps) {
  const getCategoryIcon = getBizTypeIcon(categoryId!);
  const router = useRouter();
  const { clearCurrentCart, addItem } = useCart();
  const [isPending, startTransition] = useTransition();

  const pathname = usePathname();
  const isHomePage = pathname === "/" || pathname === "";

  const book = () => {
    onBookClick?.();
    try {
      startTransition(() => {
        storeUserAction(bizId, UserActionCode.OFFER_HBOOK, { id: offerid });
        clearCurrentCart();
        router.push(`/${slug}?cb=${campId}`, { scroll: false });
      });
    } catch (error) {
      alert(error.message);
    }
  };

  const enquire = () => {
    try {
      storeUserAction(bizId, UserActionCode.OFFER_ENQ_INIT);
      clearCurrentCart();
      router.push(`/${slug}/enquiry`, { scroll: false });
    } catch (error) {
      alert(error.message);
    }
  };

  const handleOpenOffer = () => {
    if (isHomePage) {
      try {
        storeUserAction(bizId, UserActionCode.OFFER_HCC, { id: offerid });
        router.push(`/${slug}?cv=${campId}`, { scroll: true });
      } catch (error) {
        alert(error.message);
      }
    } else {
      const url = new URL(window.location.href);
      storeUserAction(bizId, UserActionCode.OFFER_CC, { id: offerid });

      dispatchBookingEvent("open-offer-view-dialog", {
        campId: campId,
        slug: url.pathname.split("/")[1],
      });
    }
  };

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${slug}${campId ? `?cb=${campId}` : ""}`
      : "";

  return (
    <div
      className="explore-offer-card cursor-pointer btn-border-remove"
      onClick={handleOpenOffer}
      role="button"
      tabIndex={0}
      aria-label={`View offer details for ${title} - ${offerPrice ? `${offerPrice}` : `${regularPrice}`} savings`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleOpenOffer();
      }}
    >
      <div className="image">
        <Image
          src={offerImage || AppImages.qtick_logo}
          alt={`${title} special offer - save up to ₹${regularPrice - (offerPrice || 0)} in ${area || "your city"}`}
          fill
          className="object-fill"
          priority={index < 4}
        />

        <div className="image-gradient"></div>

        <div className="status-info">
          <OfferStatus offerStatus={offerStatus} />
        </div>
      </div>

      <div className="px-2 bg-white">
        {showAdditionalInfo && (
          <FooterInfo
            type="offer"
            name={title}
            categoryIcon={getCategoryIcon}
            category={category}
            slug={slug}
            showFavIcon={true}
            favCount={favCount}
            offerid={offerid}
            favourite={favourite}
            onToggleFav={onToggleFav}
            campId={campId}
          />
        )}

        <div className="price-info cursor-pointer">
          {showBizLogo && (
            <Image
              src={bizLogo || AppImages.noBizLogo}
              alt={`${title} business logo - ${category} services`}
              width={64}
              height={64}
              unoptimized
              className="offer-img"
            />
          )}
          <div className="col-end">
            <div className="title">
              {title}
              {title && branch ? " - " : ""}
              {branch}
            </div>
            {area && (
              <span className="flex flex-row items-center justify-center">
                <MapPin
                  className="w-4 h-4 mr-1 text-gray-400"
                  aria-hidden="true"
                />
                {area}
              </span>
            )}
          </div>
        </div>
      </div>

      <DiscountInfo
        bizId={bizId}
        showShare={showShare}
        title={title}
        message={`Check out ${title}!`}
        shareUrl={shareUrl}
        offerPrice={offerPrice}
        regularPrice={regularPrice}
        book={() => book()}
        isBooking={isPending}
        enquire={() => enquire()}
        canBook={canBook}
        canEnquire={!canBook && canEnquire}
        bookBtnBgStyle={bookBtnBgStyle}
        bookBtnHoverStyle={bookBtnHoverStyle}
        bookBtnTextSTyle={bookBtnTextSTyle}
      />
    </div>
  );
}
