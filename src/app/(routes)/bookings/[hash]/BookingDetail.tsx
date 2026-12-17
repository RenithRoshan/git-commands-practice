"use client";
import { Calendar, Clock, Scissors, MapPin, XCircle } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatTimeFromSpringBoot } from "@/lib/utils/timeUtils";
import { formatDateWithOrdinal } from "@/lib/utils/utils";
import { Badge } from "@/app/ui/components/bill/badge";
import FloatingReview, {
  ReviewVmMinimal,
} from "@/components/ui/FloatingReview";
import { BookingData } from "@/types/booking";
import ExistingReview from "@/components/ui/ExistingReview";
import { computeReviewVmFromBooking } from "@/lib/utils/computeReviewVm";

export default function BookingDetail({ booking }: { booking: BookingData }) {
  const reviewData: ReviewVmMinimal = {
    hasReview: booking.review?.rating ? true : false,
    bizInfo: {
      name: booking.bizName,
      logo: booking.image ?? undefined,
    },
  };

  const canReview = booking.status === "CO" && booking.review === null;
  const hasReview =
    booking.status === "CO" &&
    booking.review !== null &&
    booking.review.reviewBD.length > 0;

  console.log(
    "BookingDetail - canReview:",
    canReview,
    "hasReview:",
    hasReview,
    "booking.review:",
    JSON.stringify(booking.review?.status),
    "<-------->  booking:",
    JSON.stringify(booking.review?.status),
  );

  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
        {/* Container matching the card aspect ratio */}
        <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100 mt-20">
          {/* 1. Header: Logo and Title */}
          <div className="flex flex-col items-center py-6 px-4 gap-4">
            <div className="relative w-32 h-32 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-white shadow-md flex-shrink-0">
              <img
                src={booking.image}
                alt={booking.bizName}
                className="object-cover w-full h-full"
              />
            </div>
            <div className="flex flex-col justify-center items-center text-center">
              <h3 className="font-extrabold text-xl sm:text-2xl text-gray-800">
                {booking.bizName}
              </h3>
              {booking.landmark && (
                <p className="text-sm sm:text-base text-gray-500 flex items-center gap-2 mt-1">
                  <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="break-words">{booking.landmark}</span>
                </p>
              )}
            </div>
          </div>

          {/* 2. Gradient Status Bar */}
          <div className="mx-4 sm:mx-6 bg-blue-50 border border-blue-100 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-center gap-3">
            {booking.code && (
              <span className="text-gray-700 font-bold text-lg sm:text-xl tracking-widest">
                {booking.code}
              </span>
            )}
            {/* {getStatusBadge(booking.status)} */}
            <StatusBadge status={booking.status} customTextStyle="text-base" />
          </div>

          {/* 3. Details Section */}
          <div className="py-6 px-6 sm:px-8 md:px-16 space-y-6">
            {/* Date */}
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-100 flex-shrink-0">
                <Calendar className="w-5 h-5 text-blue-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-400 font-bold uppercase">
                  Date
                </p>
                <p className="font-bold text-gray-700 text-base sm:text-lg break-words">
                  {formatDateWithOrdinal(booking.bookingDate)}
                </p>
              </div>
            </div>

            {/* Time */}
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-100 flex-shrink-0">
                <Clock className="w-5 h-5 text-blue-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-400 font-bold uppercase">
                  Time
                </p>
                <p className="font-bold text-gray-700 text-base sm:text-lg">
                  {formatTimeFromSpringBoot({
                    countryCode: booking.countryCode,
                    dateTimeStr: booking.bookingDate,
                  })}
                </p>
              </div>
            </div>

            {/* Services */}
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-100 flex-shrink-0">
                <Scissors className="w-5 h-5 text-blue-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-400 font-bold uppercase mb-1.5">
                  Services
                </p>
                <div className="flex flex-wrap gap-2">
                  {booking.items.map((item) => (
                    <Badge
                      key={item.id}
                      variant="secondary"
                      className="px-3 py-1 bg-primary/10 text-primary text-sm"
                    >
                      {item.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {hasReview && (
            <div className="m-4">
              <ExistingReview
                review={computeReviewVmFromBooking(booking)}
                type={"BK"}
              />
            </div>
          )}
          <FloatingReview
            reviewData={reviewData}
            reviewPagePath={`/review?h=${booking.urlHash}&t=BK`}
            forceVisible={canReview}
            pointsValue={booking.earnPoints}
          />
        </div>
      </div>

      {}
    </>
  );
}
