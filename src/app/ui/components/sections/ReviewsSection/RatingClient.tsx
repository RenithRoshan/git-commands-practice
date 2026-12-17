"use client";

import AppColor from "@/lib/config/AppColors";
import AppString from "@/lib/config/AppString";
import { ColorScheme, BizInfo } from "@/types/BizInfo";
import Divider from "@mui/material/Divider";
import ProgressBar from "@ramonak/react-progress-bar";
import Link from "next/link";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Star } from "lucide-react";
import { ViewAllButton } from "../../shared/ViewAllButton";
import { UserActionCode } from "@/types/UserAction";
import Rating from "@mui/material/Rating";
import useMediaQuery from "@mui/material/useMediaQuery";
import { breakpoints } from "@/lib/hooks/useMediaQuery";

export function RatingClientOld({
  bizData,
  isDetailedView = true,
}: {
  bizData: BizInfo;
  isDetailedView?: boolean;
}) {
  const categoryRatingMap: { [key: string]: string } = {
    amb: "ambRating",
    sts: "stsRating",
    qos: "qosRating",
    cln: "clnRating",
    pun: "punRating",
    que: "queRating",
    fln: "flnRating",
    cus: "cusRating",
    vfm: "vfmRating",
  };

  const categoryTitleMap: { [key: string]: string } = {
    amb: AppString.Ambience,
    sts: AppString.StaffSkills,
    qos: AppString.QualityOfService,
    cln: AppString.Cleanliness,
    pun: AppString.Punctuality,
    que: AppString.QueuingExperience,
    fln: AppString.Friendliness,
    cus: AppString.CustomerService,
    vfm: AppString.ValueForMoney,
  };

  const getRatingByCategory = (category: string, bizData: BizInfo): number => {
    const ratingKey = categoryRatingMap[category];
    return ratingKey ? bizData.business[ratingKey] : -1;
  };

  const getTitleByCategory = (category: string): string => {
    return categoryTitleMap[category] || "";
  };

  return (
    <div
      className={`flex flex-col justify-center items-center ${
        !isDetailedView ? "my-1 md:my-2" : ""
      }`}
    >
      <div
        className={`flex flex-col w-full justify-center items-center ${
          !isDetailedView ? "pl-4 md:pl-8 pr-8 md:pr-8 mt-1 md:mt-2" : ""
        }`}
      >
        <div className="flex flex-row justify-center items-center mt-2">
          <span className="  text-black text-4xl md:text-[44px] font-semibold mr-1.5 md:mr-3">
            {bizData.business.ratingValue.toFixed(2)}
          </span>
          <span className=" text-black text-3xl md:text-[44px] font-semibold ">
            ★
          </span>
        </div>
        <span className="text-gray-500 text-lg font-normal  mt-3 ">
          {`${bizData.business.ratingCount} Ratings & `}
          {`${bizData.business.reviewCount} Reviews`}
        </span>
      </div>
      <div
        className={`flex flex-col  w-full justify-center  ${
          !isDetailedView
            ? "pl-4 md:pl-8 pr-4 md:pr-8 my-3 md:my-6"
            : "pb-4 pl-4"
        }`}
      >
        <LinearProgressBar
          ratingBY={5}
          startRatingCount={bizData.business.fiveCount}
          bizData={bizData}
        ></LinearProgressBar>
        <LinearProgressBar
          ratingBY={4}
          startRatingCount={bizData.business.fourCount}
          bizData={bizData}
        ></LinearProgressBar>
        <LinearProgressBar
          ratingBY={3}
          startRatingCount={bizData.business.threeCount}
          bizData={bizData}
        ></LinearProgressBar>
        <LinearProgressBar
          ratingBY={2}
          startRatingCount={bizData.business.twoCount}
          bizData={bizData}
        ></LinearProgressBar>
        <LinearProgressBar
          ratingBY={1}
          startRatingCount={bizData.business.oneCount}
          bizData={bizData}
        ></LinearProgressBar>
      </div>

      {isDetailedView ? (
        <div className="lg:h-screen overflow-y-scroll">
          {bizData.business.reviewCategories?.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-x-4">
              {bizData.business.reviewCategories.map(
                (result, index) =>
                  getRatingByCategory(result, bizData) >= 0 && (
                    <div key={index}>
                      <CircleProgressBar
                        rating={getRatingByCategory(result, bizData)}
                        title={getTitleByCategory(result)}
                        color={bizData.business.profile.colorScheme}
                      />
                    </div>
                  ),
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="w-full justify-center relative inline-block m-1 md:m-2">
            {/* <Divider sx={{ height: 0.5, width: '100%', bgcolor: 'black'  }}   />  Add Later @pradeep*/}
          </div>

          <a
            href={`${bizData.seoSchema.id}/reviews`}
            className="text-blue-500 text-center m-1 md:m-2"
          >
            View All
          </a>
        </>
      )}
    </div>
  );
}

export function RatingClient({
  bizData,
  isDetailedView = false,
}: {
  bizData: BizInfo;
  isDetailedView?: boolean;
}) {
  const router = useRouter();
  const isMobile = useMediaQuery(breakpoints.mobile);

  const handleViewAll = () => {
    console.log("Clicked View All");
    router.push(`${bizData.seoSchema.id}/reviews`);
  };

  const overall = bizData.business.reviewCount;
  const overallRatingCount = bizData.business.ratingCount;

  const getPercentage = (count: number) => {
    const value = count / overallRatingCount;
    return isNaN(value) ? 0 : value * 100;
  };

  const categories = [
    { name: "Ambience", value: bizData.business.ambRating.toFixed(1) },
    {
      name: "Quality of Service",
      value: bizData.business.qosRating.toFixed(1),
    },
    { name: "Value for Money", value: bizData.business.vfmRating.toFixed(1) },
    { name: "Cleanliness", value: bizData.business.clnRating.toFixed(1) },
    { name: "Customer Service", value: bizData.business.cusRating.toFixed(1) },
    {
      name: "Queuing Experience",
      value: bizData.business.queRating.toFixed(1),
    },
  ];

  const fiveCount = bizData.business.fiveCount;
  const fourCount = bizData.business.fourCount;
  const threeCount = bizData.business.threeCount;
  const twoCount = bizData.business.twoCount;
  const oneCount = bizData.business.oneCount;

  const ratingBars = [
    { star: 5, percent: getPercentage(fiveCount), count: fiveCount },
    { star: 4, percent: getPercentage(fourCount), count: fourCount },
    { star: 3, percent: getPercentage(threeCount), count: threeCount },
    { star: 2, percent: getPercentage(twoCount), count: twoCount },
    { star: 1, percent: getPercentage(oneCount), count: oneCount },
  ];

  const ratingValue = bizData.business.aggregateRating;

  return (
    <div className={`flex flex-col items-center w-full md:w-[600px]`}>
      <div
        className={`flex flex-col w-full justify-center items-center gap-2 pt-4`}
      >
        <div className="flex items-center gap-1">
          <Rating
            value={ratingValue}
            precision={0.1}
            readOnly
            max={5}
            sx={{ fontSize: isMobile ? 24 : 28 }}
          />
          <span className="text-sm md:text-lg font-bold">
            {`${ratingValue.toFixed(2)} out of 5`}
          </span>
        </div>
        <div className="flex flex-row justify-start items-center gap-2 font-medium text-sm text-gray-600">
          <div className="text-[15px] font-semibold leading-none">
            {overallRatingCount}
          </div>
          <div className="text-sm font-medium leading-none">Ratings</div>
          <div className="text-[15px] font-semibold leading-none">
            {overall}
          </div>
          <div className="text-sm font-medium leading-none">Reviews</div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-4 justify-center items-center md:p-8 p-4 w-full">
        <div className="flex flex-col w-full md:w-[70%] md:pr-3 px-4">
          <div className={`flex flex-col  w-full`}>
            <div className="flex flex-col gap-2">
              {ratingBars.map((r) => (
                <div key={r.star} className="flex items-center gap-3">
                  <div className="flex flex-row justify-start items-center">
                    <span className="w-4 text-md font-bold text-primary">
                      {r.star}
                    </span>
                    <span className="text-primary text-[12px]">★</span>
                  </div>

                  <div className="flex-1 h-[10px] bg-gray-200 rounded">
                    <div
                      className="h-[10px] bg-black rounded"
                      style={{ width: `${r.percent}%` }}
                    />
                  </div>
                  <span className="w-4 text-sm text-black">{`${r.count.toFixed(
                    0,
                  )}`}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Divider
          className="hidden md:block"
          orientation="vertical"
          flexItem
          sx={{
            bgcolor: AppColor.grey_light,
          }}
        />

        <div className="w-full grid grid-cols-2 items-start gap-2">
          {categories.map((cat, index) => {
            if (Number(cat.value) == 0) return;
            return (
              <div
                key={index}
                className="flex flex-col items-center justify-center"
              >
                <p className="text-[13px] font-medium line-clamp-1">
                  {cat.name}
                </p>
                <p className="text-lg font-bold  text-primary">{cat.value}</p>
              </div>
            );
          })}
        </div>
      </div>

      {!isDetailedView && (
        <>
          <div className="w-full justify-center relative inline-block">
            <Divider
              sx={{ height: 0.05, width: "100%", bgcolor: AppColor.grey_light }}
            />
          </div>
          <ViewAllButton
            userAction={UserActionCode.REVIEW_CC}
            routePath={`${bizData.seoSchema.id}/reviews`}
            customClass={
              "self-center text-center p-1 mt-2 md:p-2 tracking-widest"
            }
            colorScheme={bizData.business.profile.colorScheme}
            bizId={bizData.bizId}
            buttonText={"View all Reviews"}
          />
        </>
      )}
    </div>
  );
}

export function LinearProgressBar({
  ratingBY,
  startRatingCount,
  bizData,
}: {
  ratingBY: number;
  startRatingCount: number;
  bizData: BizInfo;
}) {
  let ratingPercentage =
    (startRatingCount / bizData.business.ratingCount) * 100;
  let colorScheme = bizData.business.profile.colorScheme;
  return (
    <>
      <div className="w-full justify-start items-start">
        <div className="flex flex-row  justify-center items-center p-1.5">
          <span className="  text-black text-sm font-medium mr-1">
            {ratingBY}
          </span>
          <span className=" text-black text-xs font-semibold ">★</span>
          <div className="flex-1 mx-6">
            <ProgressBar
              height="10px"
              completed={ratingPercentage.toFixed(1)}
              isLabelVisible={false}
              bgColor={colorScheme.primary}
            />
          </div>
          <span className="flex text-gray-500 text-sm font-normal mr-1">
            {startRatingCount}
          </span>
        </div>
      </div>
    </>
  );
}

export function CircleProgressBar({ rating, color, title }) {
  return (
    <>
      <div className="flex flex-col justify-center items-center  px-1.5 py-4">
        <div
          style={{ width: 70, height: 70 }}
          className="flex flex-col justify-center items-center "
        >
          <CircularProgressbar
            value={rating * 20}
            text={`${rating.toFixed(1)}`}
            styles={buildStyles({
              // Rotation of path and trail, in number of turns (0-1)
              rotation: 0.0,

              // Whether to use rounded or flat corners on the ends - can use 'butt' or 'round'
              strokeLinecap: "round",

              // Text size
              textSize: "24px",

              // How long animation takes to go from one percentage to another, in seconds
              pathTransitionDuration: 0.5,

              // Can specify path transition in more detail, or remove it entirely
              // pathTransition: 'none',

              // Colors
              pathColor: color.primaryColor,
              textColor: color.onBackgroundColor,
              trailColor: AppColor.grey_light,
              backgroundColor: AppColor.white,
            })}
          />
        </div>

        <span className="text-black text-[14px] mt-1">{title}</span>
      </div>
    </>
  );
}

export function ReviewSummary({
  bizData,
  setFilterRating,
}: {
  bizData: BizInfo;
  setFilterRating: (rating: number) => void;
}) {
  const isMobile = useMediaQuery(breakpoints.mobile);
  const {
    business: {
      aggregateRating,
      reviewCount,
      ratingCount,
      fiveCount,
      fourCount,
      threeCount,
      twoCount,
      oneCount,
      ambRating,
      qosRating,
      vfmRating,
      clnRating,
      cusRating,
      queRating,
    },
  } = bizData;

  const [localRating, setLocalRating] = useState<number | null>(null);

  const ratingCounts: Record<number, number> = {
    5: fiveCount,
    4: fourCount,
    3: threeCount,
    2: twoCount,
    1: oneCount,
  };

  const getPercentage = (count: number) =>
    ratingCount ? (count / ratingCount) * 100 : 0;

  const handleRatingClick = (star: number) => {
    setLocalRating((prev) => (prev === star ? null : star));
    setFilterRating(star);
  };

  const ratingBars = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: ratingCounts[star],
    percent: getPercentage(ratingCounts[star]),
    onClick: () => handleRatingClick(star),
  }));

  const categories = [
    { name: "Ambience", value: ambRating.toFixed(1) },
    { name: "Quality of Service", value: qosRating.toFixed(1) },
    { name: "Value for Money", value: vfmRating.toFixed(1) },
    { name: "Cleanliness", value: clnRating.toFixed(1) },
    { name: "Customer Service", value: cusRating.toFixed(1) },
    { name: "Queuing Experience", value: queRating.toFixed(1) },
  ];

  return (
    <div className="w-full  bg-transparent flex flex-col md:p-4 gap-4 ">
      {/* ===== TOP SUMMARY ===== */}
      <div className="flex flex-col justify-center items-center gap-2">
        <div className="flex items-center gap-1">
          <Rating
            value={aggregateRating}
            precision={0.1}
            readOnly
            max={5}
            sx={{ fontSize: isMobile ? 24 : 28, color: AppColor.orange_dark }}
          />
          <span className="text-sm md:text-lg font-bold">
            {aggregateRating.toFixed(2)}
          </span>
        </div>
        <div className="flex items-center gap-2 truncate text-gray-600">
          <span className="text-[15px] md:text-[19px] font-semibold">{ratingCount}</span>
          <span className="text-sm md:text-lg font-medium">Ratings &</span>
          <span className="text-[15px] md:text-[19px] font-semibold">{reviewCount}</span>
          <span className="text-sm md:text-lg font-medium">Reviews</span>
        </div>
      </div>

      {/* ===== RATING SLIDER ===== */}
      <div className="flex flex-col gap-3 md:gap-6 pt-4 px-4 md:px-0">
        {ratingBars.map((r) => (
          <button
            key={r.star}
            onClick={r.onClick}
            className="flex btn-border-remove items-center gap-0 h-4 w-full active:scale-[0.98]"
          >
            {/* Star */}
            <div className="flex items-center gap-1 min-w-[40px]">
              <span className="text-sm font-bold text-primary">{r.star}</span>
              <Star className="w-4 h-4 fill-primary" />
            </div>

            {/* Slider */}
            <div className="flex-1 h-3 bg-gray-200 rounded-[4px] overflow-hidden">
              <div
                className={`h-3 rounded-[4px] transition-all duration-300 ${
                  localRating === r.star
                    ? "bg-primary-base scale-y-110"
                    : "bg-gray-800"
                }`}
                style={{ width: `${r.percent}%` }}
              />
            </div>

            {/* Count */}
            <span className="text-xs text-gray-600 min-w-[28px] text-right">
              {r.count.toFixed(0)}
            </span>
          </button>
        ))}
      </div>

      {/* ===== CATEGORY RATINGS ===== */}
      <div className="w-full pt-8 pr-4">
        <div className="grid grid-cols-3 md:grid-cols-2 gap-2 md:gap-4">
          {categories.map((cat) => {
            if (Number(cat.value) == 0) return;

            return (
              <div
                key={cat.name}
                className="flex flex-col items-center justify-center text-center">
                <p className="text-xs md:text-sm text-gray-500">{cat.name}</p>
                <p className="text-lg md:text-xl font-bold text-primary mt-1">
                  {cat.value}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
