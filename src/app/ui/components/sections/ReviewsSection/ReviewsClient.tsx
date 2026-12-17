"use client";
import { CarouselSlide } from "@/app/ui/components/CarouselSlide";
import CustomDialog from "@/app/ui/components/CustomDialog";
import { OurReviewCard } from "@/app/ui/components/sections/ReviewsSection/ReviewCard";
import { ReviewPage } from "@/app/ui/components/sections/ReviewsSection/ReviewPage";
import { UseDeviceOrientation } from "@/lib/config/UseDeviceOrientation";
import { ColorScheme, ReviewProps, BizInfo } from "@/types/BizInfo";
import { UserActionCode } from "@/types/UserAction";
import { useMediaQuery, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import React from "react";
import { useRouter } from "next/navigation";
import ExitIcon from "@/app/ui/components/alert/ExitIcon";
import { RatingClient } from "./RatingClient";
import { storeUserAction } from "@/lib/utils/utils";
import DDMMMYYYY from "@/lib/config/date-formatter";
import { Menu, Star } from "lucide-react";
import Image from "@/app/ui/components/FallbackImage";
import Modal from "../GallerySection/ImageViewer/Modal";
import { BizMediaProps } from "@/types/BizMediaProps";
import {
  CustomLeftArrow,
  CustomRightArrow,
} from "../../shared/CarouselCustomArrows";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { ViewAllButton } from "../../shared/ViewAllButton";

export function ReviewsClient({
  bizData,
  reviews,
  colorScheme,
}: {
  bizData: BizInfo;
  reviews: ReviewProps[];
  colorScheme: ColorScheme;
}) {
  const theme = useTheme();
  const isMobileView = useMediaQuery(theme.breakpoints.down("md"));
  const [showModal, setShowModal] = useState(false);
  const { orientation } = UseDeviceOrientation();

  const router = useRouter();

  const openModalHandler = () => {
    storeUserAction(bizData.bizId, UserActionCode.REVIEW_CC);
    router.push(`${bizData.seoSchema.id}/reviews`);
  };

  const closeModalHandler = () => {
    setShowModal(false);
  };

  const remainingCount = reviews.length;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  return (
    <>
      {showModal && (
        <CustomDialog
          orientation={orientation}
          title="Reviews"
          isOpen={showModal}
          onclose={closeModalHandler}
          titleChildren={
            <div className="flex flex-row p-8 justify-between items-center">
              <h2
                className="text-2xl md:text-2xl font-semibold"
                style={{ color: colorScheme.onPrimary }}
              >
                Rating & Reviews
              </h2>
              <button
                onClick={closeModalHandler}
                aria-label="Close reviews modal"
              >
                <ExitIcon iconColor={colorScheme.onPrimary} />
              </button>
            </div>
          }
          contentChildren={
            <>
              <div className="hidden lg:flex divide-x-2">
                <div className="flex-1 lg:flex-auto lg:w-[30%] overflow-y-scroll">
                  <div className="fixed flex-1 lg:flex-auto lg:w-[25%]">
                    <RatingClient bizData={bizData} />
                  </div>
                </div>
                <div className="flex-1 lg:flex-auto lg:w-[70%] p-4">
                  <ReviewList reviews={reviews} colorScheme={colorScheme} />
                </div>
              </div>
              <div className="lg:hidden flex flex-col">
                <div className="flex flex-col">
                  <RatingClient bizData={bizData} />
                </div>
                <div className="flex flex-col pt-2">
                  <ReviewList reviews={reviews} colorScheme={colorScheme} />
                </div>
              </div>
            </>
          }
        />
      )}

      <article
        className="gd-carousel-wrapper"
        aria-label={`Customer reviews for ${businessName} in ${city}`}
      >
        <CarouselSlide
          showDots={false}
          showArrows={reviews.length > 1}
          autoPlay={false}
          centerModes={false}
          customLeftArrow={<CustomLeftArrow />}
          customRightArrow={<CustomRightArrow />}
          className="p-0 mr-0"
          desktopItems={4}
          itemClassName="pr-2"
        >
          {reviews.map((item: ReviewProps, index: number) => {
            if (item.ratingValue === 0) return null;
            return (
              <OurReviewCard
                key={index}
                review={item}
                bizData={bizData}
                colorScheme={colorScheme}
              />
            );
          })}
        </CarouselSlide>
      </article>
      {((reviews.length > 4 && !isMobileView) ||
        (reviews.length > 1 && isMobileView)) && (
        <div className="flex flex-row justify-center">
          <ViewAllButton
            customClass="mt-8"
            buttonText={"View All"}
            userAction={UserActionCode.REVIEW_CC}
            ariaLabel={`View all ${remainingCount} customer reviews for ${businessName}`}
            remainingCount={remainingCount}
            routePath={`${bizData.seoSchema.id}/reviews`}
            colorScheme={colorScheme}
            bizId={bizData.bizId}
          />
        </div>
      )}
    </>
  );
}

export function ReviewList({
  reviews,
  colorScheme,
}: {
  reviews: ReviewProps[];
  colorScheme: ColorScheme;
}) {
  return (
    <div
      className="space-y-6"
      role="list"
      aria-label="List of customer reviews"
    >
      {reviews.map((review, index) => (
        <ReviewPage key={index} review={review} colorScheme={colorScheme} />
      ))}
    </div>
  );
}

export function ReviewListView({
  reviews,
  colorScheme,
  filterRating,
  bizData,
}: {
  reviews: ReviewProps[];
  colorScheme: ColorScheme;
  filterRating: number | null;
  bizData: BizInfo;
}) {
  const [localReviews, setLocalReviews] = useState<ReviewProps[]>(reviews);

  useEffect(() => {
    if (filterRating != null) {
      const filteredReviews = reviews.filter((r) => {
        const rating = r.ratingValue;

        if (typeof rating !== "number") return false;
        if (filterRating === 1) {
          return rating >= 0 && rating <= 1;
        }

        return (
          rating >= filterRating && rating < filterRating + 1 && rating <= 5
        );
      });

      setLocalReviews(filteredReviews);
      return;
    }

    setLocalReviews(reviews);
  }, [filterRating, reviews]);

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-5 scrollbar-hide" role="list">
        {localReviews.length === 0 ? (
          <div className="w-full flex items-center justify-center h-16 text-base text-gray-500">
            No Reviews Available
          </div>
        ) : (
          localReviews.map((review, index) => {
            if (review.ratingValue === 0) return null;

            const serviceText = review.items?.join(", ") || "";

            return (
              <ReviewCard
                colorScheme={colorScheme}
                key={index}
                userName={review.name}
                serviceTaken={serviceText}
                date={review.datePublished}
                rating={review.ratingValue}
                reviewText={review.reviewBody}
                reviewImgs={review.reviewImgs}
                bizData={bizData}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

interface ReviewCardProps {
  userName: string;
  serviceTaken: string;
  date: string;
  rating: number;
  reviewText: string;
  colorScheme: ColorScheme;
  reviewImgs: BizMediaProps[];
  openModal?: () => void;
  bizData: BizInfo;
}

const ReviewCard: React.FC<ReviewCardProps> = ({
  userName,
  serviceTaken,
  date,
  rating,
  reviewText,
  colorScheme,
  reviewImgs,
  bizData,
}) => {
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [selectedImageIndex, setSelectedImage] = useState<number>(0);

  const openImageDialogHandler = (index: number) => {
    setShowImageDialog(true);
    setSelectedImage(index);
  };

  const closeImageDialogHandler = () => {
    setShowImageDialog(false);
    setSelectedImage(0);
  };

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  return (
    <article
      className="w-full border bg-white border-gray-200 rounded-lg p-4 flex flex-col gap-4 shadow-sm"
      itemScope
      itemType="https://schema.org/Review"
    >
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-bold text-gray-900" itemProp="author">
            {userName}
            {serviceTaken && (
              <>
                <span className="text-sm font-normal text-gray-600 mx-2">
                  for
                </span>
                <span
                  className="text-sm"
                  style={{ color: colorScheme.primary }}
                  itemProp="itemReviewed"
                >
                  {serviceTaken}
                </span>
              </>
            )}
          </h3>
          <time
            className="text-xs text-gray-500 font-medium"
            dateTime={date}
            itemProp="datePublished"
          >
            {DDMMMYYYY(date)}
          </time>
        </div>

        {/* Rating Stars */}
        <div
          className="flex gap-0.5"
          itemProp="reviewRating"
          itemScope
          itemType="https://schema.org/Rating"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-4 h-4 ${
                star <= rating
                  ? "fill-amber-400 text-amber-400"
                  : "fill-gray-200 text-gray-200"
              }`}
              aria-hidden="true"
            />
          ))}
          <meta itemProp="ratingValue" content={rating.toString()} />
          <meta itemProp="bestRating" content="5" />
          <meta itemProp="worstRating" content="1" />
        </div>
      </div>

      {/* Review Body */}
      <div
        className="text-base font-medium leading-relaxed text-gray-700"
        itemProp="reviewBody"
      >
        <p>{reviewText}</p>
      </div>

      {reviewImgs.length > 0 && (
        <div
          className="flex flex-wrap gap-2"
          role="list"
          aria-label="Review photos"
        >
          {reviewImgs.map((src, index) => (
            <div
              onClick={() => openImageDialogHandler(index)}
              key={index}
              className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-200 cursor-pointer hover:opacity-90 transition-opacity"
              role="listitem"
              tabIndex={0}
              aria-label={`View review photo ${index + 1}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openImageDialogHandler(index);
                }
              }}
            >
              <Image
                src={src.url}
                alt={`Customer review photo for ${businessName} – ${city}`}
                fill
                className="object-cover"
                itemProp="image"
              />
            </div>
          ))}
        </div>
      )}

      {showImageDialog && (
        <Modal
          bizId={bizData.bizId}
          media={reviewImgs}
          onClose={closeImageDialogHandler}
          itemIndex={selectedImageIndex}
        />
      )}
    </article>
  );
};
