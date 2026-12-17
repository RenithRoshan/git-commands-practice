import { PaginationProps } from "@/types/PaginationProps";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  pagination,
  onPageChange,
}: {
  pagination: PaginationProps;
  onPageChange: any;
}) {
  const maxVisible = 6;

  let start = Math.max(1, pagination.page - Math.floor(maxVisible / 2));
  let end = start + maxVisible - 1;

  if (end > pagination.totalPages) {
    end = pagination.totalPages;
    start = Math.max(1, end - maxVisible + 1);
  }

  return (
    <div className="relative p-4 border-t border-gray-100 rounded-xl text-sm">
      <div className="absolute left-4 bottom-3 -translate-y-1/2  text-gray-700 font-medium">
        Page {pagination.page} of {pagination.totalPages}
      </div>
      <div className="flex justify-center items-center gap-6">
        <button
          disabled={!pagination.hasPrev}
          onClick={() => onPageChange(pagination.page - 1)}
          className={`flex items-center justify-center font-semibold btn-border-remove ${
            pagination.hasPrev
              ? "text-primary-base hover:underline"
              : "text-gray-400 cursor-not-allowed"
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>PREVIOUS</span>
        </button>

        <div className="flex items-center">
          {Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
            (pageNo) => (
              <button
                key={pageNo}
                onClick={() => onPageChange(pageNo)}
                className={`w-8 h-8 flex items-center justify-center btn-border-remove rounded-full text-sm font-semibold ${
                  pagination.page === pageNo
                    ? "bg-primary-base text-white"
                    : "text-gray-700 hover:text-primary-base"
                }`}
              >
                {pageNo}
              </button>
            ),
          )}
        </div>

        <button
          disabled={!pagination.hasNext}
          onClick={() => onPageChange(pagination.page + 1)}
          className={`flex items-center justify-center font-semibold btn-border-remove
    ${
      pagination.hasNext
        ? "text-primary-base hover:underline"
        : "text-gray-400 cursor-not-allowed"
    }`}
        >
          <span>NEXT</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
