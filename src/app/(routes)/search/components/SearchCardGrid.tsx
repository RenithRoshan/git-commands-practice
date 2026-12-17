'use client';

import Image from "@/app/ui/components/FallbackImage";
import { Star, MapPin, Phone, Heart, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { BizCardModel } from "@/types/BizCardModel";
import { Header } from "@/app/ui/components/BusinessCard/Grid/Header";
import { Body } from "@/app/ui/components/BusinessCard/Grid/Body";
import { Footer } from "@/app/ui/components/BusinessCard/Grid/Footer";

export interface SearchCardGridProps {
  result: BizCardModel;
  onToggleFavourite?:any,
  customClass?:any,
  customImageClass?:string,
}

export function SearchCardGrid({ result}: SearchCardGridProps) {

  return (
    <div
      key={result.bizId}
      className="rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-gray-200 overflow-hidden bg-white"
    >
      <Link href={`/${result.slugName}`}>
        <Header result={result} />

        <Body result={result} />
        <Footer result={result} />
      </Link>
    </div>
  );

  return (
    <Link
      href={`/biz/${result.slugName}`}
      className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col h-full border border-gray-200"
    >
      {/*
        <div className="border-t px-4 py-3 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="flex-start">
              <Link
                href={`/single-listing-03/${result.bizId}`}
                className="flex items-center gap-1 text-gray-600 hover:text-primary transition"
              >
                <span>{Icon} </span>
                <span>{result.bizType}</span>
              </Link>
            </div>{" "}
            <span className="text-xs text-gray-400">+2</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="font-bold text-primary">{result.rating}</span>
            <span className="text-gray-500">{result.reviewCount}</span>
          </div>
        </div> */}
      {/* Fixed height image container */}
      <div className="relative h-48 bg-gray-200">
        <Image
          src={result.qlogo || "/assets/images/default-biz.jpg"}
          alt={result.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Status Badges - positioned absolutely */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              false ? "bg-green-500 text-white" : "bg-red-500 text-white"
            }`}
          >
            {false ? "OPEN" : "CLOSED"}
          </span>
        </div>

        {/* Wishlist Icon */}
        <button
          className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-sm hover:bg-gray-50 transition-colors"
          aria-label="Add to favorites"
        >
          <Heart size={18} className="text-gray-600" />
        </button>
      </div>

      {/* Content section - flex-grow to fill remaining space */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Title with verified badge - fixed height */}
        <div className="flex items-start gap-2 mb-2 min-h-[28px]">
          <h3 className="text-base font-semibold text-gray-900 line-clamp-1 flex-grow">
            {result.name}
          </h3>
          <CheckCircle2 className="text-green-500 flex-shrink-0" size={18} />
        </div>

        {/* Description - fixed height with line clamp */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2 h-10">
          {result.description || "Discover amazing services near you."}
        </p>

        {/* Contact info - consistent spacing */}
        <div className="space-y-1.5 mb-3 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <Phone size={16} className="flex-shrink-0 text-gray-400" />
            <span className="truncate">{result.phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={16} className="flex-shrink-0 text-gray-400" />
            <span className="truncate">{result.location || "Unknown"}</span>
          </div>
        </div>

        {/* Footer - pushed to bottom with mt-auto */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
          <span className="text-xs text-gray-600 px-2 py-1 bg-gray-50 rounded-md">
            {result.bizType || "General"}
          </span>

          <div className="flex items-center gap-1">
            <Star size={16} className="text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-medium text-gray-900">{"4.5"}</span>
            <span className="text-xs text-gray-500">({32})</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
