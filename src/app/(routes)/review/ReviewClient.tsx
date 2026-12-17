"use client";

import { notFound, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Calendar,
  Clock,
  Loader2,
  MapPin,
  Scissors,
  Send,
  Star,
  Ticket,
} from "lucide-react";
import { cn, formatDateWithSuffix } from "@/lib/utils/utils";
import { Badge } from "@/app/ui/components/bill/badge";
import { useEffect, useRef, useState } from "react";
import { Textarea } from "@headlessui/react";
import type { ReviewedItem, ReviewResponse, ReviewVm } from "@/types/ReviewVm";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";
import GuestCheckoutModal, {
  ReviewPayload,
} from "../[slug]/components/GuestCheckoutModal";
import { BillData, ReviewBreakDown } from "@/types/BillDataVM";
import {
  computeReviewVmFromBill,
  computeReviewVmFromBooking,
} from "@/lib/utils/computeReviewVm";
import { BookingData } from "@/types/booking";
import { formatTimeFromSpringBoot } from "@/lib/utils/timeUtils";
import { CustomButton } from "@/app/ui/components/alert/CustomButton";
import AppColor from "@/lib/config/AppColors";
import {
  calculateAverage,
  errorToast,
  successToast,
} from "@/lib/utils/helpers";
import { forEach } from "lodash";
import Link from "next/link";
import { confettiPresets } from "@/lib/utils/confetti";
import { ReviewSuccessDialog } from "./ReviewSuccessDialog";

type ReviewType = "BI" | "BK" | null;

async function fetchBill(
  hash: string,
  initialRating?: string,
): Promise<BillData | null> {
  try {
    const res = await fetch(
      `/api/bills/${hash}?initialRating=${initialRating ?? 0}`,
      {
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchBooking(hash: string): Promise<any | null> {
  try {
    const res = await fetch(`/api/bookings/${hash}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function mapBillOrBookingToReviewVm(
  raw: any,
  type: ReviewType,
  initialRating?: string | undefined,
): ReviewVm | null {
  if (!raw) return null;

  try {
    const isBill = type === "BI";
    const isBooking = type === "BK";
    const entity = raw;

    console.log(
      "Mapping raw data to ReviewVm. Type:",
      type,
      "InitialRating:",
      initialRating,
      "Raw data:",
      raw,
    );

    if (isBill) {
      const reviewVm = computeReviewVmFromBill(
        raw as BillData,
        initialRating !== undefined ? Number(initialRating) : undefined,
      );
      return reviewVm;
    } else if (isBooking) {
      const reviewVm = computeReviewVmFromBooking(
        raw as BookingData,
        initialRating !== undefined ? Number(initialRating) : undefined,
      );
      return reviewVm;
    }

    const hasReview = !!entity.review;

    const breakdown: ReviewBreakDown[] =
      entity.review?.breakdown?.map((item: any) => ({
        code: item.code || item.category || "unknown",
        label: item.label || item.name || "Category",
        rating: Number(item.rating) || 0,
      })) ?? [];

    console.log(
      "Mapped review breakdown:",
      breakdown,
      "from raw review breakdown:",
      entity.review?.breakdown,
    );

    const reviewedItems: ReviewedItem[] =
      (isBill ? entity.items : (entity.items ?? entity.addons ?? []))?.map(
        (it: any) => ({
          id: Number(it.id || it.itemId),
          name: it.name || it.title || "Item",
        }),
      ) ?? [];

    const avg = entity.review?.rating ?? 0;
    const stars = Math.floor(avg);
    const hasHalf = avg % 1 >= 0.5;

    return {
      reviewId: entity.review?.id || 0,
      billId: isBill ? entity.id || entity.billId : undefined,
      bookingId: !isBill ? entity.id || entity.bookingId : undefined,
      bizInfo: {
        name: entity.business?.name || entity.bizName || "Business",
        logo: entity.business?.logo || entity.logo || "",
        bizId: entity.business?.id || entity.bizId || 0,
        operId: entity.business?.operatorId || entity.operId || 0,
      },
      agentName: entity.agent?.name || entity.staff?.name || null,
      overallRating: avg,
      formattedOverallRating: avg ? avg.toFixed(1) : "—",
      filledStars: stars,
      hasHalfStar: hasHalf,
      comments: entity.review?.comments || entity.review?.text || "",
      reply: entity.review?.businessReply || entity.review?.reply || "",
      reviewBreakdown: breakdown,
      reviewedItems,
      ratingDate: entity.review?.createdAt || entity.review?.date || null,
      hasReview,
      reviewStatus: entity.review?.reviewStatus || null,
    };
  } catch (err) {
    console.error("Failed to map to ReviewVm", err);
    return null;
  }
}

export default function ReviewClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const vmJson = searchParams.get("vm");
  const hash = searchParams.get("h")?.trim();
  const initialRating = searchParams.get("rv") || undefined;
  const typeParam = (searchParams.get("t")?.trim().toUpperCase() ||
    "") as ReviewType;

  const [vm, setVm] = useState<ReviewVm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [overallRating, setOverallRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [payload, setPayload] = useState<ReviewPayload | null>(null);
  const [authAction, setAuthAction] = useState<"REVIEW" | null>(null);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [isMenuHidden, setIsMenuHidden] = useState(false);
  const lastScrollY = useRef(0);

  const [reviewResult, setReviewResult] = useState<ReviewResponse | null>(null);
  const [showReviewSuccess, setShowReviewSuccess] = useState(false);

  useEffect(() => {
    if (showReviewSuccess) {
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }, [showReviewSuccess]);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setLoading(true);
      setError(null);

      if (hash && ["BI", "BK"].includes(typeParam || "")) {
        console.log(
          "Fetching data for review with hash:",
          hash,
          "and type:",
          typeParam,
          "initialRating:",
          initialRating,
        );

        let rawData: any = null;

        if (typeParam === "BI") {
          rawData = await fetchBill(hash, initialRating);
        } else if (typeParam === "BK") {
          rawData = await fetchBooking(hash);
        }

        if (!rawData) {
          if (isMounted) {
            setError("Invalid or expired review link");
            setLoading(false);
          }
          return;
        }

        console.log("Fetched raw data for review:", initialRating);

        const mapped = mapBillOrBookingToReviewVm(
          rawData,
          typeParam,
          initialRating,
        );
        if (mapped) {
          if (isMounted) setVm(mapped);
        } else {
          if (isMounted) setError("Could not process review data");
        }
      } else if (vmJson) {
        try {
          const decoded = decodeURIComponent(vmJson);
          const parsed = JSON.parse(decoded) as ReviewVm;
          if (isMounted) setVm(parsed);
        } catch (err) {
          console.error("Failed to parse vm JSON", err);
          if (isMounted) setError("Invalid review data format");
        }
      } else {
        if (isMounted) setError("Missing review parameters");
      }

      if (isMounted) setLoading(false);
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [vmJson, hash, typeParam]);

  useEffect(() => {
    if (!vm) return;

    const initialRatings: Record<string, number> = {};
    vm.reviewBreakdown.forEach((bd) => {
      if (bd.rating > 0) {
        initialRatings[bd.code] =
          initialRating !== undefined ? Number(initialRating) : bd.rating;
      }
    });
    setRatings(initialRatings);

    setComment(vm.comments || "");
  }, [vm]);

  const canEditReview = vm?.reviewStatus == "UA" || vm?.reviewStatus == null;

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const buttonEl = e.currentTarget;

    if (!vm || submitting) return;
    setSubmitting(true);

    try {
      const reviewBD = vm.reviewBreakdown.map((bd) => ({
        code: bd.code,
        rating: ratings[bd.code] ?? 0,
      }));

      let payloadData: ReviewPayload = {
        bookingId: vm.bookingId || 0,
        bizId: vm.bizInfo.bizId,
        billId: vm.billId || 0,
        operId: vm.bizInfo.operId,
        rating: overallRating,
        comments: comment.trim(),
        reviewBD,
      };

      const res = await fetch("/api/customer/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Submit failed");
      }

      const data = (await res.json()).review as ReviewResponse;

      if (!isAuthenticated) {
        payloadData = { ...payloadData, review: data };
        setPayload(payloadData);
        setAuthAction("REVIEW");
        setShowGuestModal(true);
        return;
      }
      setReviewResult(data);
      setShowReviewSuccess(true);
    } catch (err: any) {
      console.error("Review submit error:", err);
      errorToast(err.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSuccessClose = () => {
    setShowReviewSuccess(false);
    setReviewResult(null);
    handleBack();
  };

  const handleBack = () => {
    const action =
      vm?.billId !== 0 && vm?.billId != undefined ? "/bills" : "/bookings";
    router.replace(`${action}/${hash}`);
    router.refresh();
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;

      const isScrollingDown = currentY > lastScrollY.current;
      const isAtTop = currentY <= 30;

      // 🔹 Hide only when scrolling down past 30px
      if (isScrollingDown && currentY > 30) {
        setIsMenuHidden(true);
      }

      // 🔹 Show ONLY when fully scrolled to top
      if (isAtTop) {
        setIsMenuHidden(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const displayId = vm?.code;
  const idLabel =
    vm?.billId !== 0 && vm?.billId != undefined ? "BILL" : "Booking";

  const bizLocation = vm?.bizInfo.landmark ?? vm?.bizInfo.address?.formatted;

  const bizCountryCode =
    vm?.bizInfo.address?.countryCode ?? vm?.bizInfo.countryCode;

  useEffect(() => {
    const formatted =
      vm?.formattedOverallRating && vm.formattedOverallRating !== "—"
        ? Number(vm.formattedOverallRating)
        : 0;

    const data = vm?.overallRating ?? formatted;

    if (data != null) {
      setOverallRating(data);
    }
  }, [vm?.overallRating, vm?.formattedOverallRating]);

  function handleRatingChange(code: string, star: number) {
    if (!canEditReview) return;

    setRatings((prev) => {
      const updated = { ...prev, [code]: star };
      setOverallRating(calculateAverage(updated, 2));
      return updated;
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !vm) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 text-center">
        <div>
          <h2 className="text-2xl font-bold text-destructive mb-3">Error</h2>
          <p className="text-muted-foreground">
            {error || "Invalid or missing review link"}
          </p>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* Header with Biz Info */}
        <div
          className={cn(
            "fixed w-full bg-white shadow-sm transition-all duration-300 p-2",
            isMenuHidden ? "hidden" : "top-0",
          )}
        >
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center gap-4 mb-2 md:mb-4">
              <div className="flex items-center gap-3">
                <Link
                  className="relative h-12 w-12 md:h-16 md:w-16 rounded-lg border overflow-hidden shrink-0 cursor-pointer"
                  href={`/${vm.bizInfo.slugName}`}
                >
                  <Image
                    src={vm.bizInfo.logo}
                    alt="logo"
                    fill
                    className="object-cover"
                  />
                </Link>
                <div>
                  <h1 className="font-bold text-lg lg:text-xl leading-tight">
                    {vm.bizInfo.name}
                  </h1>
                  {bizLocation && (
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />{" "}
                      <span className="overflow-ellipsis line-clamp-1">
                        {bizLocation}
                      </span>
                    </p>
                  )}
                </div>
              </div>
              {typeof overallRating === "number" && (
                <div className="bg-yellow-50 px-2 py-1 rounded border border-yellow-200 flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-yellow-700 text-xl">
                    {overallRating.toFixed(1)}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 mb-2 md:mb-4">
              {vm.date && (
                <>
                  {bookHeaderInfoTile(
                    <Calendar className="w-4 h-4 md:w-5 md:h-5" />,
                    "Date",
                    formatDateWithSuffix(new Date(vm.date)),
                  )}
                </>
              )}
              {bizCountryCode && (
                <>
                  {bookHeaderInfoTile(
                    <Clock className="w-4 h-4 md:w-5 md:h-5" />,
                    "Time",
                    formatTimeFromSpringBoot({
                      countryCode: bizCountryCode,
                      dateTimeStr: vm.date,
                    }),
                  )}
                </>
              )}
              <>
                {bookHeaderInfoTile(
                  <Ticket className="w-4 h-4 md:w-5 md:h-5" />,
                  idLabel,
                  displayId,
                )}
              </>
            </div>

            <div className="flex items-center gap-3 px-2">
              <div className="p-1 md:p-2 bg-blue-100 rounded-md text-blue-600 shrink-0">
                <Scissors className="w-4 h-4 md:w-5 md:h-5" />
              </div>

              <div className="flex flex-nowrap gap-2 overflow-x-auto no-scrollbar">
                {vm.reviewedItems.map((item) => (
                  <Badge
                    key={item.id}
                    variant="secondary"
                    className="px-3 py-1 bg-primary/10 text-primary whitespace-nowrap shrink-0"
                  >
                    {item.name}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Review  */}
        <main className="container max-w-[1000px] px-2 pt-[150px] md:pt-[220px] pb-24">
          <div className="flex flex-col bg-white">
            {/* Ratings Group */}
            <div className="flex flex-col">
              {vm.reviewBreakdown.map((bd, index) => {
                const currentRating = ratings[bd.code] ?? bd.rating ?? 0;
                return (
                  <div key={bd.code}>
                    <div className="flex justify-between items-center bg-white py-3 md:py-4 px-3 md:px-4">
                      <div className="flex flex-col gap-1">
                        <p className="font-semibold md:font-bold text-gray-700 text-sm md:text-lg tracking-widest">
                          {bd.label}
                        </p>
                        <div className="flex gap-3 md:gap-3 mt-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={cn(
                                "w-6 h-6 md:w-8 md:h-8 transition-all cursor-pointer",
                                star <= currentRating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-200",
                              )}
                              onClick={() => handleRatingChange(bd.code, star)}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-xl md:text-2xl font-black text-slate-800">
                        {currentRating || "0"}
                      </span>
                    </div>

                    {/* Custom Divider: Hidden after the last item */}
                    {index !== vm.reviewBreakdown.length - 1 && (
                      <div className="h-[1px] w-full bg-gray-200" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Large spacer between ratings group and comment section */}
            <div className="px-6 py-6 w-full">
              <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-tight">
                Your Comments
              </h3>
              <Textarea
                className="p-3 font-medium tracking-wide text-base bg-white border-2 border-slate-200 focus:border-blue-500 rounded-xl w-full focus-visible:ring-0"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={!canEditReview}
                rows={4}
                maxLength={500}
                placeholder={canEditReview ? "Add additional notes..." : ""}
              />
              <p className="text-xs text-muted-foreground mt-1 text-right font-semibold">
                {comment.length}/500
              </p>
            </div>

            <CustomButton
              className="w-full bg-primary hover:bg-primary-light text-white py-4  rounded-xl font-bold text-lg shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 mt-8 flex items-center justify-center gap-2"
              disabled={submitting}
              onClick={handleSubmit}
            >
              {submitting ? <Loader2 className="animate-spin" /> : "SUBMIT"}
            </CustomButton>
          </div>
        </main>

        <GuestCheckoutModal
          open={showGuestModal}
          onClose={() => {
            setShowGuestModal(false);
            setSubmitting(false);
            handleBack();
          }}
          resetFields={() => {}}
          authAction={authAction}
          countryCode="IN"
          setSnackbar={() => {}}
          onSuccess={async () => {
            setShowGuestModal(false);
            // if (payload) {
            //   await handleSubmit();
            // }
          }}
          reviewPayload={payload ?? undefined}
          setReviewResult={setReviewResult}
          setShowReviewSuccess={setShowReviewSuccess}
        />
      </div>
      {showReviewSuccess && reviewResult && (
        <ReviewSuccessDialog
          reviewData={reviewResult}
          onClose={handleReviewSuccessClose}
        />
      )}
    </>
  );

  function bookHeaderInfoTile(
    iconComponent: React.ReactNode,
    caption: string,
    valueText?: string,
  ) {
    return (
      <div className="flex items-center gap-2 bg-blue-50/50 p-1 md:p-2 rounded-lg">
        <div className="p-1 md:p-2 bg-blue-100 rounded-md text-blue-600">
          {iconComponent}
        </div>
        <div>
          <p className="text-[10px] md:text-xs uppercase font-bold text-gray-400">
            {caption}
          </p>
          <p className="text-xs md:text-base font-semibold md:font-bold">
            {valueText}
          </p>
        </div>
      </div>
    );
  }
}
