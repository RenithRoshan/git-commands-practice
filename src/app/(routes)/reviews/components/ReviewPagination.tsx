"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ReviewPagination({ totalPages, currentPage }: { totalPages: number, currentPage: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handlePage = useCallback(
    (page: number) => {
      if (page < 1 || page > totalPages) return;
      
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", page.toString());
      
      // Push native URL updates resolving through the master `page.tsx`
      router.push(pathname + "?" + params.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [searchParams, pathname, router, totalPages]
  );

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-6 mt-16 mb-8 p-4 bg-white border border-gray-100 rounded-2xl shadow-sm w-fit mx-auto">
      <button 
        onClick={() => handlePage(currentPage - 1)}
        disabled={currentPage <= 1}
        className="px-5 py-2.5 flex items-center gap-2 rounded-xl bg-gray-50 hover:bg-gray-100 hover:text-primary text-sm font-bold transition-all disabled:opacity-40 disabled:hover:text-inherit disabled:hover:bg-gray-50 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-4 h-4" /> Prev
      </button>
      
      <span className="text-sm font-bold text-gray-800 bg-gray-50 px-6 py-2.5 rounded-xl border border-gray-200">
        Page {currentPage} of {totalPages}
      </span>

      <button 
        onClick={() => handlePage(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="px-5 py-2.5 flex items-center gap-2 rounded-xl bg-gray-50 hover:bg-gray-100 hover:text-primary text-sm font-bold transition-all disabled:opacity-40 disabled:hover:text-inherit disabled:hover:bg-gray-50 disabled:cursor-not-allowed"
      >
        Next <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
