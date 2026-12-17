import {getBase64} from "@/lib/utils/getBase64";
import { BizMediaProps } from "@/types/BizMediaProps";
import Image from "next/image";

type ImgContainerWithBlurLoaderProps = {
  className?: string;
  image: BizMediaProps;
  width: number;
  height: number;
};

type ImageContainerProps = {
  className?: string;
  imageUrl: string;
  imageAltUrl: string;
  width: number;
  height: number;
};

export function ImgContainerWithBlurLoader({
  className,
  image,
  width,
  height
}: ImgContainerWithBlurLoaderProps) {

  const ratio = height / width;
  if (!image.url) return null;

  return (
    <div
      className={`relative ${className}`}
      style={{
        aspectRatio: `${width} / ${height}`,
      }}
    >
      <Image
        src={image.url}
        alt={image.alt}
        fill
        className="object-container"
        placeholder={image.blurredDataUrl ? "blur" : undefined}
        blurDataURL={image.blurredDataUrl}
        sizes="100vw"
        width={0}
        height={0}
      />
    </div>
  );
}

export function ImageContainer({
  className,
  imageUrl,
  imageAltUrl,
  width,
  height
}: ImageContainerProps) {

  const ratio = height / width;
  if (!imageUrl) return null;

  return (
    <div
      className={`relative ${className}`}
      style={{
        aspectRatio: `${width} / ${height}`,
      }}
    >
      <Image
        src={imageUrl}
        alt={imageAltUrl}
        fill
        className="object-container"
        sizes="100vw"
        width={0}
        height={0}
      />
    </div>
  );
}
