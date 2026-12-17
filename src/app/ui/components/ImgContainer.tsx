import React from "react";
import Image from "@/app/ui/components/FallbackImage";

type Props = {
  color: string | undefined;
  borderColor?: string | undefined;
  backgroundColor: string | undefined;
  src: string;
  alt: string;
  imgClassName?: string;
  className?: string;
  placeHolderStr: string | undefined;
};

export const ImgContainer = ({
  color,
  borderColor,
  backgroundColor,
  src,
  alt,
  imgClassName,
  className,
  placeHolderStr,
}: Props) => {
  return (
    <div
      className={`${className}`}
      style={{
        borderColor: `${borderColor}`,
      }}
    >
      {src.length > 0 ? (
        <Image
          src={src}
          alt={alt}
          width={80}
          height={80}
          className={`${imgClassName} object-cover`}
          unoptimized
          style={{
            backgroundColor: `${backgroundColor}`,
          }}
          sizes="(min-width: 1280px) 278px, (min-width: 1040px) calc(12.73vw + 118px), (min-width: 800px) 33.18vw, (min-width: 540px) 50vw, calc(100vw - 16px)"
        />
      ) : (
        <div className={`relative bg-clip-border h-full w-full  overflow-hidden flex-col  flex items-center text-gray-400 justify-center`}>
          <p
            className="font-bold text-[14px] md:text-xl  h-full w-full flex items-center justify-center"
            style={{
              color: `${color}`,
              backgroundColor: `${backgroundColor}`,
            }}
          >
            {placeHolderStr}
          </p>
        </div>
      )}
    </div>
  );
};
