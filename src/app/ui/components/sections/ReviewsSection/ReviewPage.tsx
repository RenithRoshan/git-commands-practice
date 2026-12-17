import { ColorScheme, ReviewProps } from "@/types/BizInfo";
import React from "react";
import Image from "@/app/ui/components/FallbackImage";
import Rating from "@mui/material/Rating";
import AppColor from "@/lib/config/AppColors";
import AppImages from "@/lib/config/AppImages";
import DDMMMYYYY from "@/lib/config/date-formatter";
import ReplyIcon from "../../alert/ReplyIcon";

export const ReviewPage = ({
  review,
  colorScheme,
}: {
  review: ReviewProps;
  colorScheme: ColorScheme;
}) => {
  const nameFirstLetter: String =
    review.name.length > 0 ? review.name.substring(0, 2) : "-";
  return (
    <div
      key={review.reviewNo}
      className="relative flex overflow-hidden flex-col">
        <div className="flex justify-start flex-col px-10">
          <div className="flex justify-start flex-row">
            <div className="flex justify-start flex-col w-full h-full">
              <div className="justify-start flex-col">            
                <div className="flex justify-between items-center gap-2 font-bold text-blue-gray-500">
                  <div className="flex flex-row justify-start items-start">
                    <div className="px-2 py-[2px] mr-2 text-[14px] rounded-[4px] justify-center items-center font-medium"
                      style={{ backgroundColor: `${colorScheme.primary}`, color: `${colorScheme.background}` }}>
                        {review.ratingValue.toFixed(1)}
                        </div>
                        <div className="flex flex-col justify-start ">
                        <Rating name="half-rating-read" value={review.ratingValue} precision={0.5} readOnly />
                        </div>
                    </div>
                  
                </div>
                <div className="flex flex-row font-normal text-[15px] justify-start items-center py-2.5 text-gray-500 ">
                  {DDMMMYYYY(review.datePublished)}
                  <p className="font-normal text-gray-500 px-4">{review.name}</p>
                </div>
              </div>
            </div>
          </div>
          {(review.items?.length ?? 0) > 0 ? (
            <ul className="seoTagContentList pb-1">
              {(review.items ?? []).map((tag, index: number) => (
                <div
                  key={index}
                  className="px-2 py-1 mr-2 mt-2 text-[14px] rounded-full justify-normal items-center border-[1px] lg:border-[1px]"
                  style={{ color: `${colorScheme.onPrimary}`, borderColor: `${colorScheme.primary}` }}>
                  {tag}
                </div>
              ))}
            </ul>
          ) : null}

          {review.reviewBody?.length > 0 && <div className="flex flex-row item-start justify-start ">
            
            <p className="font-normal text-[14px] md:text-[16px] justify-start item-start text-ellipsis line-clamp-2 pb-1">
            {review.reviewBody}
                </p>
          </div>}

          {review.reply?.length > 0 &&<div className="flex justify-start flex-row item-center content-center pl-0.5">
            <ReplyIcon iconColor={AppColor.grey_dark}/>
            <p className="ml-2 font-normal text-[12px] md:text-[14px] " style={{color: AppColor.grey_dark}}>
                    {review.reply}
                </p>
          </div>}

        {review.reviewImgs.length > 0 && <div className="flex flex-col">
          <ul className="flex flex-wrap justify-start mt-2">
            {review.reviewImgs.map((image, index) => {
              return (
                <li
                  key={index}
                className="relative m-1  h-[50px] md:h-[60px] w-[90px] md:w-[60px]  flex bg-clip-border
                      rounded-md overflow-hidden flex-col justify-normal"
              >
                <div>
                  <Image
                    width={50}
                    height={50}
                    className="h-[50px] md:h-[60px] object-full w-full  "
                    src={image.url ?? AppImages.noData}
                    alt={image.thumbnail}
                    unoptimized
                  />
                </div>
                </li>
              );
            })}
          </ul>
        </div>}
      </div>
      <div className="py-6">
        <hr />
      </div>
    </div>
  );
};
