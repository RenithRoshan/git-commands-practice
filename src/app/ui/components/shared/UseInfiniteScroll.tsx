import { useEffect, useRef, useCallback } from "react";

interface UseInfiniteScrollProps {
  // isMobile: boolean;
  hasNextPage: boolean;
  loading: boolean;
  onLoadMore: () => void;
}

export function useInfiniteScroll({
  // isMobile,
  hasNextPage,
  loading,
  onLoadMore,
}: UseInfiniteScrollProps) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasNextPage) return;

    // Disconnect previous observer
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        // ONLY fire if intersecting AND we are not currently loading/locked
        if (entry.isIntersecting && !loading) {
          onLoadMore();
        }
      },
      { rootMargin: "200px" } // Load 200px before the user reaches the bottom
    );

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current);
    }
    return () => observerRef.current?.disconnect();
  }, [loading, hasNextPage, onLoadMore]); //isMobile

  return { sentinelRef };
}