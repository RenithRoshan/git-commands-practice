"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { ReviewSummary } from "@/app/ui/components/sections/ReviewsSection/RatingClient";
import { ReviewListView } from "@/app/ui/components/sections/ReviewsSection/ReviewsClient";
import { ResponsivePagination } from "@/app/ui/components/shared/ResponsivePagination";
import { viewAllReviews } from "@/lib/services/clientApi";
import { ViewAllReviewProps } from "@/types/ViewAllReviews";
import { useInfiniteScroll } from "@/app/ui/components/shared/UseInfiniteScroll";
import { LimitOption } from "@/enums/LimitOptions";
import { useMediaQuery, breakpoints } from "@/lib/hooks/useMediaQuery";
import { LoadReviewState } from "./LoadReviewState";
import { Menu, Star } from "lucide-react";
import CustomSortDropdown from "@/app/ui/components/CustomDropdownChip";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { BackButton } from "@/app/ui/components/sections/GallerySection/BackButton";

type ReviewSearchProps = {
  rating: number;
  page: number;
  limit: number;
  isInitial: boolean;
};

export default function AllReviewsClient({ bizData }) {
  const isMobile = useMediaQuery(breakpoints.mobile);

  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [reviews, setReviews] = useState<ViewAllReviewProps | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageNo, setPageNo] = useState(0);
  const [selectedLimit, setSelectedLimit] = useState<LimitOption>(
    LimitOption.TWENTY,
  );
  const isFetchingRef = useRef(false);
  const viewStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (viewStartTimeRef.current) {
          const durationMs = Date.now() - viewStartTimeRef.current;
          sendViewDuration(durationMs);
          viewStartTimeRef.current = null;
        }
      } else {
        viewStartTimeRef.current = Date.now();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    viewStartTimeRef.current = Date.now();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      if (viewStartTimeRef.current) {
        const durationMs = Date.now() - viewStartTimeRef.current;
        sendViewDuration(durationMs);
      }
    };
  }, []);

  const sendViewDuration = (durationMs: number) => {
    const durationSeconds = Math.floor(durationMs / 1000);

    if (durationSeconds < 2) return; // noise filter

    storeUserAction(bizData.bizId, UserActionCode.REVIEW_SEC, {
      value: durationSeconds,
    });

    viewStartTimeRef.current = null;
  };

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isInitial = pageNo === 0;
    setPageNo(0);
    setReviews(null);
    loadReviews({
      rating: filterRating ?? 0,
      page: 0,
      limit: Number(selectedLimit),
      isInitial: isInitial,
    });
  }, [filterRating, selectedLimit]);

  /* API CALL  */
  const loadReviews = useCallback(
    async ({ rating, page, limit, isInitial = false }: ReviewSearchProps) => {
      // 2. CHECK LOCK: If a call is in progress, exit immediately
      if (isFetchingRef.current) return;

      try {
        isFetchingRef.current = true; // Lock it
        setLoading(true);
        setError(null);

        const res = await viewAllReviews(
          rating,
          limit,
          page,
          bizData.slug,
        );

        if (!res) throw new Error("Failed to load reviews");

        setReviews((prev) => {
          const currentData = prev?.data || [];

          const newData = res?.data ?? [];

          return {
            data: [...currentData, ...newData],
            pagination: res?.pagination || prev?.pagination,
          };
        });
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        // 3. ARTIFICIAL DELAY: Wait 500ms before unlocking and hiding loader
        setTimeout(() => {
          setLoading(false);
          isFetchingRef.current = false; // Unlock it
        }, 500);
      }
    },
    [bizData.slug, isMobile],
  );

  /* FETCH ON PAGE / FILTER / LIMIT CHANGE */
  useEffect(() => {
    const isInitial = pageNo === 0;
    loadReviews({
      rating: filterRating ?? 0,
      page: pageNo,
      limit: Number(selectedLimit),
      isInitial: isInitial,
    });
  }, [pageNo, filterRating, selectedLimit, loadReviews]);

  /* INFINITE SCROLL */
  const { sentinelRef } = useInfiniteScroll({
    loading,
    hasNextPage: reviews?.pagination.hasNext ?? false,
    onLoadMore: () => {
      if (!loading) {
        setPageNo((prev) => prev + 1);
      }
    },
  });

  // useEffect(() => {
  //   if (!isMobile) {
  //     window.scrollTo({ top: 0, behavior: "smooth" });
  //   }
  // }, [pageNo, isMobile]);

  const toggleFilterRating = (value: number) => {
    setFilterRating((prev) => (prev === value ? null : value));
  };

  const bgColor = bizData.business.profile.colorScheme.primaryLightest;

  const limitOptions = [
    { value: LimitOption.FIFTEEN, label: "15" },
    { value: LimitOption.TWENTY, label: "20" },
    { value: LimitOption.THIRTY, label: "30" },
    { value: LimitOption.SIXTY, label: "60" },
  ];

  const handleLimitChange = (limit: LimitOption) => {
    setSelectedLimit(limit);
  };

  return (
    <div style={{ backgroundColor: bgColor }}>
      <div className="fixed top-0 left-0 w-full z-50">
        <BizNavBar bizData={bizData} initialSticky />
      </div>
      <div className="relative top-[40px] md:top-[50px]">
       <BackButton className="text-black"/>
      <div className="px-4 md:container md:mt-22 flex flex-col md:flex-row gap-8">
        <aside className="md:w-[360px] shrink-0">
          <ReviewSummary
            bizData={bizData}
            setFilterRating={toggleFilterRating}
          />
        </aside>

        <div
          ref={scrollRef}
          className="flex-1 min-h-[90vh] overflow-y-auto scrollbar-hide"
        >
          <div className="flex flex-row justify-between items-center mb-3 px-1">
            {filterRating != null ? (
              <div className="flex justify-center items-center gap-2 text-xl md:text-2xl font-semibold">
                <div className="flex items-center justify-center gap-0.5">
                  <span className="text-md font-bold">{filterRating}</span>
                  <Star className="w-5 h-5 fill-gray-700" />
                </div>
                <span>Reviews</span>
              </div>
            ) : (
              <p className="text-xl md:text-2xl font-semibold">Customer Reviews</p>
            )}
            <CustomSortDropdown
              icon={<Menu className="w-4 h-4 mr-1.5" />}
              className="min-w-4"
              selectedSort={selectedLimit}
              handleSortChange={handleLimitChange}
              data={limitOptions}
            />
          </div>
          {loading && pageNo === 0 && (
            <div className="flex flex-col gap-4">
              <LoadReviewState />
            </div>
          )}

          {error && <p className="text-red-500 text-center">{error}</p>}

          {(!loading || pageNo != 0) && reviews && (
            <>
              <ReviewListView
                filterRating={filterRating}
                reviews={reviews.data}
                colorScheme={bizData?.business.profile.colorScheme}
                bizData={bizData}
              />

              <ResponsivePagination
                pagination={reviews.pagination}
                loading={loading}
                sentinelRef={sentinelRef}
                onPageChange={setPageNo}
              />
            </>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
