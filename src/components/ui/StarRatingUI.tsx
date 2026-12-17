"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export const StarRating = ({
  reviewPagePath,
  starSize,
}: {
  reviewPagePath: string;
  starSize?: number;
}) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div
      className="flex items-center justify-center gap-3"
      onMouseLeave={() => setHovered(0)}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const value = i + 1;
        const active = value <= hovered;
        return (
          <Link
            key={i}
            href={`${reviewPagePath}&rv=${value}`}
            aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
            className="flex items-center transition-transform duration-150 hover:scale-125 active:scale-95"
            onMouseEnter={() => setHovered(value)}
            onFocus={() => setHovered(value)}
            onBlur={() => setHovered(0)}
          >
            <Star
              size={starSize}
              strokeWidth={1.4}
              className={
                active
                  ? "fill-yellow-400 text-yellow-500 transition-colors duration-150"
                  : "text-amber-600/70 transition-colors duration-150"
              }
            />
          </Link>
        );
      })}
    </div>
  );
};
