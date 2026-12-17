import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { Pagination } from "./Pagination";
import { PaginationProps } from "@/types/PaginationProps";

interface ResponsivePaginationProps {
  pagination: PaginationProps;
  onPageChange: (page: number) => void;
  loading?: boolean;
  sentinelRef?: React.RefObject<HTMLDivElement>;
}

export function ResponsivePagination({
  pagination,
  onPageChange,
  loading,
  sentinelRef,
}: ResponsivePaginationProps) {
  const isMobile = useMediaQuery(breakpoints.mobile);

  if (pagination.totalPages == 0) return null;

  return (
    <div
      ref={sentinelRef}
      className="h-24 w-full flex flex-col items-center justify-center gap-3"
    >
      {loading ? (
        <>
          <div className="relative w-10 h-10">
            <svg
              className="animate-spin-slow"
              width="40"
              height="40"
              viewBox="0 0 100 100"
            >
              <defs>
                <linearGradient id="grad" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#193e7b" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>

              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="url(#grad)"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="200"
                strokeDashoffset="60"
              />
            </svg>

            <div className="absolute inset-0 rounded-full blur-md" />
          </div>

          <span className="animate-dots text-gray-600 text-sm font-medium tracking-wide">
            Loading more
          </span>
        </>
      ) : !pagination.hasNext ? (
        <span className="text-gray-400 text-sm font-medium">
          You’ve reached the end {/* 🎉 */}
        </span>
      ) : null}
    </div>
  );

  return <Pagination pagination={pagination} onPageChange={onPageChange} />;
}
