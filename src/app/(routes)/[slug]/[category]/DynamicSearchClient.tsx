"use client";

import { useEffect, useRef } from "react";
import ResultsSection from "@/app/(routes)/search/components/ResultsSection";
import { useSearchLogic } from "@/app/(routes)/search/controller/useSearchLogic";

interface DynamicSearchClientProps {
  initialLocation: string;
  initialCategory: string;
}

export default function DynamicSearchClient({
  initialLocation,
  initialCategory,
}: DynamicSearchClientProps) {
  const search = useSearchLogic({
    initialLocation,
    initialCategory,
    initialView: "grid",
  });

  const fallbackAttempted = useRef(false);

  useEffect(() => {
    // If initial loading is done, results are empty, and we haven't tried fallback yet
    if (
      !search.loading && 
      search.results && 
      search.results.data.length === 0 && 
      !fallbackAttempted.current &&
      search.bizCategory === initialCategory &&
      !search.query
    ) {
      console.log(`[SEO Client Fallback] No exact category match for "${initialCategory}". Retrying as keyword search.`);
      fallbackAttempted.current = true;
      
      // Perform fallback search
      search.search({
        query: initialCategory,
        category: "",
        loc: initialLocation,
        pageNo: 0,
      });

      // Update UI state
      search.setQuery(initialCategory);
      search.setBizCategory("");
    }
  }, [search.loading, search.results, initialCategory, initialLocation, search]);

  return (
    <div className="w-full">
      <ResultsSection {...search} />
    </div>
  );
}
