import { useState, useEffect } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    // console.log("Current window width:", window.innerWidth);
    // console.log("Query:", query);
    
    const media = window.matchMedia(query);
    
    // console.log("Media query matches:", media.matches);
    
    setMatches(media.matches);

    const listener = (e: MediaQueryListEvent) => {
      // console.log("Media query changed - Width:", window.innerWidth, "Matches:", e.matches);
      setMatches(e.matches);
    };

    if (media.addListener) {
      media.addListener(listener);
      return () => media.removeListener(listener);
    } else {
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, [query]);

  return matches;
}

export const breakpoints = {
  mobile: "(max-width: 480px)",
  tablet: "(min-width: 481px) and (max-width: 1024px)",
  desktop: "(min-width: 1025px)",
  // largeDesktop: "(min-width: 1440px)",
} as const;