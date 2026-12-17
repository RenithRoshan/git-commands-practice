"use client";

import { useEffect, useState } from "react";
import { BizCardModel } from "@/types/BizCardModel";
import { BusinessCard } from "@/app/ui/components/BusinessCard";
import { ViewButton } from "../search/components/ViewButton";
import { BsList, BsUiRadiosGrid } from "react-icons/bs";

export default function MyFavouritesClient({ myFavourites, loadFavourites }) {
  const [favourites, setFavourites] = useState<BizCardModel[]>(myFavourites);
  const [viewType, setViewType] = useState<"grid" | "list">("grid");

  useEffect(() => {
    setFavourites(myFavourites);
  }, [myFavourites]);

  return (
    <main className="min-h-screen bg-gray-50 pt-20 md:pt-24 pb-12 px-2">
      <div className="md:container md:mx-auto">
        <div className="mb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            My Favourites
          </h1>
          <p className="mt-1 text-gray-600 text-sm md:text-base">
            Manage and track all your Favourites
          </p>
        </div>
        <ul className="flex items-center justify-start text-sm gap-2 rounded-md p-1 pb-4">
          <ViewButton
            type="list"
            active={viewType === "list"}
            onClick={() => setViewType("list")}
          >
            <BsList />
            <span className="hidden md:block">List</span>
          </ViewButton>

          <ViewButton
            type="grid"
            active={viewType === "grid"}
            onClick={() => setViewType("grid")}
          >
            <BsUiRadiosGrid />
            <span className="hidden md:flex">Grid</span>
          </ViewButton>
        </ul>
        <div
          className={`${
            viewType === "list" ? "search-list-grid" : "search-grid"
          } auto-rows-fr`}
        >
          {favourites.map((biz, index) => {
            return (
              <BusinessCard
                key={index}
                result={biz}
                viewType={viewType}
                onToggleFavourite={loadFavourites}
              />
            );
          })}
        </div>
      </div>
    </main>
  );
}
