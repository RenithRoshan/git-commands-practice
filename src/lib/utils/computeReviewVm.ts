import type { ReviewVm } from "@/types/ReviewVm";
import { BillData, ReviewBreakDown } from "@/types/BillDataVM";
import { BookingData, ReviewInfo } from "@/types/booking";
import { convertReviewBDToReviewValue, getReviewBreakdownV1 } from "./ReviewBreakDown";

// export function computeReviewVm(source: {
//   id: string | number;
//   businessName: string;
//   businessLogo?: string;
//   tokenId?: number;
//   billId?: number;
//   bizId: number;
//   operId?: number;
//   agentName?: string | null;
//   currency: { code: string; symbol: string };
//   services?: { id: number; name: string }[];
//   review?: {
//     id?: number;
//     overallRating?: number;
//     comment?: string;
//     businessReply?: string;
//     breakdown?: ReviewBreakDown[];
//     createdAt?: string;
//   } | null;
// }): ReviewVm {
//   const hasReview = !!source.review;

//   const rating = source.review?.overallRating ?? 0;
//   const filled = Math.floor(rating);
//   const hasHalf = rating % 1 >= 0.5;

//   return {
//     reviewId: source.review?.id ?? 0,
//     bookingId: source.tokenId ?? 0,
//     billId: source.billId ?? 0,
//     bizInfo: {
//       name: source.businessName,
//       logo: source.businessLogo ?? "",
//       bizId: source.bizId,
//       operId: source.operId ?? 0
//     },
//     agentName: source.agentName ?? null,
//     overallRating: rating,
//     formattedOverallRating: rating ? rating.toFixed(1) : "—",
//     filledStars: filled,
//     hasHalfStar: hasHalf,
//     comments: source.review?.comment ?? "",
//     reply: source.review?.businessReply ?? "",
//     reviewBreakdown: source.review?.breakdown ?? [],
//     reviewedItems: source.services ?? [],
//     ratingDate: source.review?.createdAt ?? null,
//     hasReview,
//   };
// }

function computeStarProps(rating: number): {
  filledStars: number;
  hasHalfStar: boolean;
  formatted: string;
} {
  const floored = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  return {
    filledStars: floored,
    hasHalfStar: hasHalf,
    formatted: rating > 0 ? rating.toFixed(1) : "—",
  };
}


export function computeReviewVmFromBill(bill: BillData, initialRating?: number): ReviewVm {
  const review = bill.review ?? {};
  const hasReview = (review.reviewId ?? 0) > 0;
  const rating = initialRating !== undefined ? initialRating : (review.overalRating ?? 0);

  const stars = computeStarProps(rating);

  return {
    reviewId: review.reviewId ?? 0,
    billId: bill.bill.id,
    bookingId: bill.bill.bookingId,
    date: bill.bill.date,
    code: bill.bill.billNo,
    bizInfo: {
      name: bill.business?.name ?? "Business",
      logo: bill.business?.logoUrl ?? "",
      bizId: bill.business?.id ?? 0,
      operId: bill.business?.operId ?? 0,
      address: bill.business.address,
      urlHash: bill.business.urlHash,
      slugName: bill.business.slugName,
    },
    agentName: null,
    overallRating: rating,
    formattedOverallRating: stars.formatted,
    filledStars: stars.filledStars,
    hasHalfStar: stars.hasHalfStar,
    comments: review.comment ?? "",
    reply: review.reply ?? "",
    reviewBreakdown: review.reviewBD ?? [],
    reviewedItems: (bill.items ?? []).map((s) => ({
      id: s.id,
      name: s.name,
    })),
    ratingDate: null,
    hasReview,
    reviewStatus: review.reviewStatus ?? null
  };
}

export function computeReviewVmFromBooking(booking: BookingData, initialRating?: number): ReviewVm {
  const review: ReviewInfo | undefined = booking.review ?? undefined;
  const hasReview = (review?.reviewId ?? 0) > 0;
  const rating = initialRating !== undefined ? initialRating : (review?.rating ?? 0);

  console.log("Computing review VM from booking with initialRating:", initialRating, "and derived rating:", rating);

  const stars = computeStarProps(rating);

  return {
    reviewId: review?.reviewId ?? 0,
    billId: undefined,
    bookingId: booking.bookingId,
    code: booking.code,
    date: booking.bookingDate,
    bizInfo: {
      name: booking.bizName ?? "Business",
      logo: booking.image ?? "",
      bizId: booking.bizId ?? 0,
      operId: booking.operId ?? 0,
      landmark: booking.landmark,
      countryCode: booking.countryCode,
      urlHash: booking.urlHash,
      slugName: booking.slugName
    },
    agentName: null,
    overallRating: rating,
    formattedOverallRating: stars.formatted,
    filledStars: stars.filledStars,
    hasHalfStar: stars.hasHalfStar,
    comments: review?.comments ?? "",
    reply: review?.hostReply ?? "",
    reviewBreakdown: review?.reviewBD && review.reviewBD.length > 0 ? convertReviewBDToReviewValue(review.reviewBD, rating) : getReviewBreakdownV1(127,rating), //@pradeep - this is a temporary fix to show all the breakdown options until we have the actual breakdown values from the booking review API

    reviewedItems: (booking.items ?? []).map((s) => ({
      id: s.id,
      name: s.name,
    })),
    ratingDate: null,
    hasReview,
    reviewStatus: booking.review?.status ?? null
  };
}
