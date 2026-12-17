"use client";
import { BizInfo } from "@/types/BizInfo";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import ImageTile from "./ImageViewer/ImageTile";
import Modal from "./ImageViewer/Modal";
import { SectionHeaderV2 } from "../../sectionHeader/SectionHeader";
import { BizMediaProps } from "@/types/BizMediaProps";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { ViewAllButton } from "../../shared/ViewAllButton";
import { getCurrentDateTime } from "@/lib/utils/helpers";

export const getGridColumnCount = () => {
  if (window.innerWidth >= 1536) return 5; // 2xl
  if (window.innerWidth >= 1280) return 4; // lg
  if (window.innerWidth >= 768) return 3; // md
  return 2; // mobile
};

export const ImagesSection = ({ bizData }: { bizData: BizInfo }) => {
  const router = useRouter();
  const [visibleCount, setVisibleCount] = useState(12);
  const [localImagesData, setImagesData] = useState(bizData.gallery.images);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [selectedImageIndex, setSelectedImage] = useState<number>(0);

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  useEffect(() => {
    const sortedImages = [...bizData.gallery.images].sort((a, b) => {
      return new Date(b.updatedOn??getCurrentDateTime).getTime() - new Date(a.updatedOn??getCurrentDateTime).getTime();
    });

    setImagesData(sortedImages);
  }, [bizData.gallery.images]);

  useEffect(() => {
    const updateVisibleCount = () => {
      const cols = getGridColumnCount();
      const max = 15;
      const adjusted = Math.floor(max / cols) * cols;
      setVisibleCount(adjusted);
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  const openImageDialogHandler = (img: BizMediaProps, idx: number) => {
    setSelectedImage(idx);
    setShowImageDialog(true);
  };

  const closeImageDialogHandler = () => {
    setShowImageDialog(false);
    setSelectedImage(0);
  };

  const visibleImages = localImagesData.slice(0, visibleCount);
  const hasMore = visibleCount < localImagesData.length;
  const remainingCount = localImagesData.length - visibleCount;

  if (localImagesData.length === 0) return null;

  return (
    <section
      className="relative flex flex-col"
      aria-labelledby="images-heading"
    >
      <SectionHeaderV2
        primaryTitle="Gallery"
        secondaryTitle={`Images of ${businessName} in ${city}`}
      />

      <div className="flex flex-col gap-8">
        {/* <div
          className="gallery-grid-template"
          role="list"
          aria-label="Business photo gallery"
        >
          {visibleImages.map((image: BizMediaProps, index) => (
            <article
              key={index}
              className="relative overflow-hidden default-radius bg-gray-200 aspect-square"
              role="listitem"
            >
              <ImageTile
                bizId={bizData.bizId}
                image={image}
                index={index}
                openModal={() => openImageDialogHandler(image, index)}
                imageTileClass="object-cover w-full h-full"
                city={
                  bizData.business.city ||
                  bizData.business.addressLocality ||
                  DEFAULT_LOCATION.city
                }
              />
            </article>
          ))}
        </div> */}

        <div
          className="columns-2 md:columns-4 lg:columns-5 gap-4 md:gap-6"
          role="list"
          aria-label="Business photo gallery"
        >
          {visibleImages.map((image: BizMediaProps, index) => (
            <article
              key={index}
              className="relative mb-4 break-inside-avoid overflow-hidden default-radius bg-gray-200"
              role="listitem"
            >
              <ImageTile
                masonry
                bizId={bizData.bizId}
                image={image}
                index={index}
                openModal={() => openImageDialogHandler(image, index)}
                imageTileClass="rounded-lg"
                city={
                  bizData.business.city ||
                  bizData.business.addressLocality ||
                  DEFAULT_LOCATION.city
                }
              />
            </article>
          ))}
        </div>

        {hasMore && (
          <ViewAllButton
            buttonText={"View All"}
            userAction={UserActionCode.IMAGE_CC}
            customClass={"self-center"}
            ariaLabel={`View all ${remainingCount} customer reviews for ${businessName}`}
            remainingCount={remainingCount}
            routePath={`${bizData.seoSchema.id}/images`}
            colorScheme={bizData.business.profile.colorScheme}
            bizId={bizData.bizId}
          />
        )}
      </div>

      {showImageDialog && (
        <Modal
          bizId={bizData.bizId}
          media={bizData.gallery.images}
          onClose={closeImageDialogHandler}
          itemIndex={selectedImageIndex}
        />
      )}
    </section>
  );
};
