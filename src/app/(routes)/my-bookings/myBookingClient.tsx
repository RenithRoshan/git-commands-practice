"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "@/app/ui/components/FallbackImage";
import {
  Calendar,
  Phone,
  Scissors,
  Store,
  ChevronDown,
  Star,
  CreditCard,
} from "lucide-react";
import { MyBooking } from "@/app/api/user/my-bookings/route";
import toast from "react-hot-toast";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  isRebookStatus,
  isRescheduleStatus,
  isTerminalStatus,
} from "@/lib/utils/bookingStatus";
import BookingCancelDialog from "@/app/ui/components/BookingCancelDialog";
import { useCart } from "@/context/cart_context";
import { formatDateWithSuffix, storeUserAction } from "@/lib/utils/utils";
import { formatTimeFromSpringBoot } from "@/lib/utils/timeUtils";
import CartDialog from "../[slug]/components/CartDialog";
import { formatPhoneWithCountry } from "@/lib/utils/phoneFormatter";
import { CustomSelect } from "@/app/ui/components/SelectOption";
import { useRouter } from "next/navigation";
import { isPaymentDue } from "@/types/ApptSlotsDto";
import { clearSpentPaymentPage } from "@/lib/utils/pendingBookingConfirmation";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import {
  CustomBorderButton,
  CustomButton,
} from "@/app/ui/components/alert/CustomButton";
import AppColor from "@/lib/config/AppColors";
import Link from "next/link";
import { ReviewUsText } from "@/components/ui/Rate&ReviewUsText";
import { StarRating } from "@/components/ui/StarRatingUI";

type SortOption =
  | "status"
  | "date-asc"
  | "date-desc"
  | "service-name"
  | "business-name";

export default function MyBookingsClient({ myBookings, onBookingUpdated }) {
  const isMobile = useMediaQuery(breakpoints.mobile);

  const [bookings, setBookings] = useState<MyBooking[]>([]);
  const [currentBooking, setCurrentBooking] = useState<MyBooking | null>(null);
  const [openCancelDialog, setCancelDialogOpen] = useState(false);
  const [openBookDialog, setBookDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const cartService = useCart();

  const router = useRouter();

  const filteredAndSortedBookings = useMemo(() => {
    let result = [...bookings]; // clone first ✅

    if (filterStatus !== "all") {
      result = result.filter((booking) => booking.status === filterStatus);
    }

    result.sort(
      (a, b) =>
        new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime(),
    );

    return result;
  }, [bookings, filterStatus]);

  useEffect(() => {
    if (!myBookings) return;
    // const updated = myBookings.map((b) => ({
    //   ...b,
    //   earnPoints: b.earnPoints ?? 15,
    // }));

    setBookings(myBookings);
  }, [myBookings]);

  const cancelBooking = async (
    bizId: string | number,
    bizHash: string | number,
    operId: string | number,
    bookingId: string | number,
    reasonCode: string,
    reason?: string,
  ) => {
    const url =
      `/api/biz/${bizId}/booking/cancel?` +
      `bizHash=${bizHash}&` +
      `operId=${operId}&` +
      `bookingId=${bookingId}&` +
      `reasonCode=${encodeURIComponent(reasonCode)}` +
      (reason ? `&reason=${encodeURIComponent(reason)}` : "");

    try {
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });

      if (res.ok) {
        const { success, data } = await res.json();

        setBookings((prev) => {
          if (!data) {
            return prev.filter((b) => b.bookingId !== bookingId);
          }

          return prev.map((b) => (b.bookingId === bookingId ? data : b));
        });

        toast.success("Booking cancelled successfully");
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to cancel booking");
      }
    } catch (err) {
      console.error("Cancel error:", err);
      toast.error("Network error. Please try again.");
    }
  };

  function handleReschedule(booking) {
    cartService.clearCurrentCart();
    booking.items.forEach((item) => {
      cartService.addItem(
        {
          id: item.id,
          name: item.name,
          price: item.price,
          duration: item.duration,
        },
        booking.slugName,
      );
    });
    if (isMobile) {
      router.push(`${booking.slugName}/cart`);
    } else {
      setBookDialogOpen(true);
    }
  }

  function handleContact(booking) {
    window.location.href = `tel:${booking.phone}`;
  }

  const statusOptions = [
    { label: "All Status", value: "all" },
    { label: "Pending", value: "PE" },
    { label: "Queued", value: "QU" },
    { label: "Booked", value: "BO" },
    { label: "Completed", value: "CO" },
    { label: "Missed", value: "MI" },
    { label: "Cancelled", value: "CA" },
    { label: "Left", value: "LE" },
    { label: "Declined", value: "DC" },
  ];

  const handleRoute = (booking) => {
    if (!booking?.urlHash) return;
    router.push(`/bookings/${booking.urlHash}`);
  };

  return (
    <main className="min-h-screen bg-gray-50 pt-20 md:pt-24 pb-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-4 px-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            My Bookings
          </h1>
          <p className="mt-1 text-gray-600 text-sm md:text-base">
            Manage and track all your appointments
          </p>
        </div>

        {/* Sorting & Filtering Controls */}
        <div className="px-4">
          {bookings.length > 0 && (
            <div className="flex flex-row items-center justify-between pb-8">
              {/* Filter by Status */}
              <div className="flex w-[200px]">
                <CustomSelect
                  value={filterStatus}
                  onChange={setFilterStatus}
                  options={statusOptions}
                  placeholder="Filter by status"
                  label=""
                />
              </div>
              {/* Results count */}
              {
                <div className="flex items-center text-sm text-gray-600 ml-auto">
                  {filteredAndSortedBookings.length} of {bookings.length}
                </div>
              }
            </div>
          )}
        </div>

        {/* Bookings List */}
        <div className="space-y-6 px-3">
          {filteredAndSortedBookings.length > 0 ? (
            filteredAndSortedBookings.map((booking, index) => {
              const isTerminal = isTerminalStatus(booking.status);
              const isReschedule = isRescheduleStatus(booking.status);
              const isRebook = isRebookStatus(booking.status);
              const canReview =
                booking.status === "CO" && booking.review === null;

              const hasReview =
                booking.status === "CO" &&
                booking.review !== null &&
                booking.review.reviewBD.length > 0;

              return (
                <div
                  onClick={() => handleRoute(booking)}
                  key={booking.bookingId || index}
                  // href={`/${booking.slugName}`}
                  className={`block ${booking.urlHash ? "cursor-pointer" : "cursor-not-allowed"}`}
                >
                  <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                    <div className="grid md:grid-cols-4">
                      {/* Image Section */}
                      <div className="relative h-48 md:h-full bg-gradient-to-br from-indigo-50 to-purple-50">
                        {booking.image ? (
                          <Image
                            src={booking.image}
                            alt={booking.bizName}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full p-4">
                            <Store className="w-12 h-12 text-gray-400 mb-2" />
                            <p className="text-xs text-center text-gray-600 font-medium">
                              {booking.bizName}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Content Section */}
                      <div className="md:col-span-3 p-2 md:p-6">
                        {/* Header */}
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">
                              {booking.bizName}
                            </h3>
                            <p className="text-indigo-600 text-sm font-medium">
                              {booking.bizType}
                            </p>
                          </div>
                          <StatusBadge status={booking.status} />
                        </div>

                        {/* Info Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mb-5">
                          {/* Date & Time */}
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Calendar className="w-4 h-4 text-indigo-600" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-gray-500 text-xs">
                                Date & Time
                              </p>
                              <div className="flex items-center gap-1.5 font-medium text-gray-900 truncate">
                                <span>
                                  {formatDateWithSuffix(
                                    new Date(booking.bookingDate),
                                  )}
                                </span>
                                <span>at</span>
                                <span>
                                  {formatTimeFromSpringBoot({
                                    countryCode: booking.countryCode,
                                    dateTimeStr: booking.bookingDate,
                                  })}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Services */}
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Scissors className="w-4 h-4 text-indigo-600" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-gray-500 text-xs">Services</p>
                              <span className="font-medium text-gray-900">
                                {booking.items
                                  .map((item) => item.name)
                                  .join(", ")}
                              </span>
                            </div>
                          </div>

                          {/* Contact */}
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Phone className="w-4 h-4 text-indigo-600" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-gray-500 text-xs">Contact</p>
                              <span className="font-medium text-gray-900">
                                {formatPhoneWithCountry(
                                  booking.phone,
                                  booking.countryCode,
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap justify-between items-center gap-4 pb-2 md:pb-0">
                          <div className="flex gap-2 items-center justify-center md:justify-start">
                            {/*
                              The primary action while a booking still owes money, so it leads.

                              `isPaymentDue` is the same predicate the booking flow uses to
                              decide whether to send a new booking to checkout - shared rather
                              than re-tested here, because the last time this rule was written
                              out per call site every copy went stale together and customers
                              stopped being sent to pay at all.

                              Also gated on the booking still being live. A cancelled or expired
                              booking can still carry an unpaid payStatus, and offering to take
                              money for one is the one mistake here that costs the customer.
                            */}
                            {isPaymentDue(booking) && !isTerminal && (
                              <CustomButton
                                onClick={(e) => {
                                  // The card itself navigates to the business page - this must
                                  // not do both.
                                  e.preventDefault();
                                  e.stopPropagation();

                                  /*
                                    Clear the "this page is finished" marker first.

                                    Every exit from the payment page writes it, so that a stray
                                    back-press cannot drop the customer onto a checkout they had
                                    left. A tap here is the opposite - a deliberate request to
                                    pay this bill - and without clearing it the payment page
                                    redirects straight back out, which reads as the button doing
                                    nothing at all.
                                  */
                                  clearSpentPaymentPage(booking.billHash!);

                                  router.push(`/booking/payment/${booking.billHash}`);
                                }}
                                className="px-2 py-2 bg-indigo-600 text-white text-xs md:text-sm font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-1"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                Pay &amp; Confirm
                              </CustomButton>
                            )}
                            {isReschedule && (
                              <CustomButton
                                children={
                                  <>
                                    <Calendar className="w-3.5 h-3.5" />
                                    Reschedule
                                  </>
                                }
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setCurrentBooking(booking);
                                  handleReschedule(booking);
                                }}
                                className={`px-2 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-1`}
                              />
                            )}
                            {isRebook && (
                              <CustomButton
                                children={
                                  <>
                                    <Calendar className="w-3.5 h-3.5" />
                                    Rebook
                                  </>
                                }
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();

                                  const rebookBooking = {
                                    ...booking,
                                    bookingId: 0,
                                  };

                                  setCurrentBooking(rebookBooking);
                                  handleReschedule(rebookBooking);
                                }}
                                className="px-2 py-2 bg-indigo-600 text-white text-xs md:text-sm font-medium rounded-lg hover:bg-indigo-700 transition flex items-center gap-1"
                              />
                            )}
                            {!isTerminal && (
                              <CustomBorderButton
                                children={
                                  <>
                                    <svg
                                      className="w-3.5 h-3.5"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                      />
                                    </svg>
                                    Cancel
                                  </>
                                }
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setCurrentBooking(booking);
                                  setCancelDialogOpen(true);
                                }}
                                btnBgStyle={AppColor.white}
                                className="px-2 py-2 border border-red-600 text-red-600 text-xs md:text-sm font-medium rounded-lg hover:bg-red-50 transition flex items-center gap-1"
                              />
                            )}
                            <CustomBorderButton
                              children={
                                <>
                                  <Phone className="w-3.5 h-3.5" />
                                  Contact
                                </>
                              }
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleContact(booking);
                              }}
                              btnBgStyle={AppColor.white}
                              className="px-2 py-2 border border-gray-300 text-gray-700 text-xs md:text-sm font-medium rounded-lg hover:bg-gray-100 transition flex items-center gap-2"
                            />
                          </div>
                          {canReview && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="
                              relative flex flex-col
                              bg-white border border-gray-200
                              rounded-xl shadow-sm hover:shadow-md
                              overflow-hidden cursor-pointer
                              active:scale-[0.99] transition-transform
                              p-2 gap-2
                            "
                            >
                              <ReviewUsText
                                earnPoints={booking.earnPoints}
                                className="text-xs"
                              />
                              <StarRating
                                reviewPagePath={`/review?h=${booking.urlHash}&t=BK`}
                                starSize={24}
                              />
                            </div>
                          )}
                          {hasReview && (
                            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-full px-3 py-1.5">
                              <StarRow
                                rating={booking.review?.rating}
                                size={20}
                              />
                              <span className="text-xs font-semibold text-amber-900">
                                You rated
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white rounded-lg">
              <p className="text-gray-500 text-lg">
                {bookings.length === 0
                  ? "No bookings found"
                  : "No bookings match the selected filters"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      {currentBooking && openBookDialog && (
        <CartDialog
          bookingId={currentBooking.bookingId}
          bizId={currentBooking.bizId}
          countryCode={currentBooking.countryCode}
          reschedSvcDate={currentBooking.bookingDate}
          enqSpecific={false}
          open={openBookDialog}
          onClose={() => {
            setBookDialogOpen(false);
            setCurrentBooking(null);
          }}
          onRescheduleSuccess={() => {
            onBookingUpdated?.();
            setBookDialogOpen(false);
            setCurrentBooking(null);
          }}
          slugName={currentBooking.slugName}
          canBook={currentBooking.allowBooking}
        />
      )}

      {currentBooking && (
        <BookingCancelDialog
          open={openCancelDialog}
          onClose={() => {
            setCancelDialogOpen(false);
            setCurrentBooking(null);
          }}
          onConfirm={(reasonCode: number, comment?: string) => {
            cancelBooking(
              currentBooking.bizId,
              currentBooking.bizHash,
              currentBooking.operId,
              currentBooking.bookingId,
              reasonCode.toString(),
              comment || "Cancelled by user",
            );
            setCancelDialogOpen(false);
            setCurrentBooking(null);
          }}
        />
      )}
    </main>
  );
}

const StarRow = ({ rating, size = 14 }) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={size}
        strokeWidth={1.4}
        className={
          i < rating
            ? "text-amber-400 fill-amber-400"
            : "text-gray-300 fill-gray-100"
        }
      />
    ))}
  </div>
);
