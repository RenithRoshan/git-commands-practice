"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ArrowProps } from "react-multi-carousel";

const ArrowBase =
  "btn-border-remove absolute top-1/2 -translate-y-1/2 z-10 text-white p-1 " +
  "flex items-center justify-center rounded-full bg-black/30 shadow-md hover:bg-black/50 active:bg-black/50";

export const CustomLeftArrow: React.FC<ArrowProps> = ({ onClick }) => (
  <LeftArrowButton onClick={onClick} ArrowBase={ArrowBase} />
);

export const CustomRightArrow: React.FC<ArrowProps> = ({ onClick }) => (
  <RightArrowButton onClick={onClick} ArrowBase={ArrowBase} />
);

export const LeftArrowButton = ({ onClick, ArrowBase }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Previous slide"
      className={`${ArrowBase} left-0`}
    >
      <ChevronLeft className="w-7 h-7" />
    </button>
  );
};

export const RightArrowButton = ({ onClick, ArrowBase }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Next slide"
      className={`${ArrowBase} right-0`}
    >
      <ChevronRight className="w-7 h-7" />
    </button>
  );
};