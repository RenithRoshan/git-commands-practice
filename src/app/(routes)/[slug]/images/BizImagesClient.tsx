"use client";
import { useState } from "react";
import Image from "@/app/ui/components/FallbackImage";
import Modal from "@/app/ui/components/sections/GallerySection/ImageViewer/Modal";
import ImageTile from "@/app/ui/components/sections/GallerySection/ImageViewer/ImageTile";
import { BizMediaProps } from "@/types/BizMediaProps";
import { BizInfo } from "@/types/BizInfo";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";

export function BizImagesClient({
  images,
  bizData,
}: {
  images: BizMediaProps[];
  bizData: BizInfo;
}) {
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [selectedImageIndex, setSelectedImage] = useState<number>(0);

  const openImageDialogHandler = (index: number) => {
    console.log("openImageDialogHandler pressed");
    setShowImageDialog(true);
    setSelectedImage(index);
  };
  const closeImageDialoglHandler = () => {
    console.log("closeImageDialoglHandler pressed");
    setShowImageDialog(false);
    setSelectedImage(0);
  };

  return (
    <div className="pb-1 px-4">
      <div className="my-8 columns-2 md:columns-4 lg:columns-5 gap-4 md:gap-6">
        {images.map((image, index) => (
          <div key={index} className="mb-4 break-inside-avoid">
            <ImageTile
              masonry
              image={image}
              index={index}
              bizId={bizData.bizId}
              imageTileClass="rounded-lg"
              openModal={() => openImageDialogHandler(index)}
              city={
                bizData.business.city ||
                bizData.business.addressLocality ||
                DEFAULT_LOCATION.city
              }
            />
          </div>
        ))}
      </div>
      {showImageDialog && (
        <Modal
          bizId={bizData.bizId}
          media={images}
          onClose={() => {
            closeImageDialoglHandler();
          }}
          itemIndex={selectedImageIndex}
        />
      )}
    </div>
  );
}
