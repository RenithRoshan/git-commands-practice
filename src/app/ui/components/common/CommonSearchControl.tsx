"use client";
import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import { useLocation } from "@/context/LocationContext";
import { ALL_CATEGORIES, getBizTypeNameList } from "@/enums/BusinessType";
import { createUrl, storeUserAction, clearSearchId } from "@/lib/utils/utils";
import CategoryDropdown from "../CategoryDropDown";
import { UserActionCode } from "@/types/UserAction";
import { sendUserAction } from "@/lib/userAction/sendUserAction";

interface SearchBarProps {
  context?: string;
  setContext?: (val: string) => void;
  category?: string;
  setCategory?: (val: string) => void;
  enableRouting?: boolean;
  onSubmitOverride?: () => void;
  className?: string;
  showCategoryDropDown?: boolean;
}

export default function CommonSearchControl({
  context,
  setContext,
  category,
  setCategory,
  enableRouting = true,
  onSubmitOverride,
  className = "",
  showCategoryDropDown = true,
}: SearchBarProps) {
  const router = useRouter();
  const { location: selectedLocation } = useLocation();

  const [internalContext, setInternalContext] = useState(context || "");
  const [internalCategory, setInternalCategory] = useState(category || "");
  const rawBizTypeList = getBizTypeNameList();
  const bizTypeList = [
    {
      id: "",
      label: ALL_CATEGORIES,
    },
    ...rawBizTypeList,
  ];

  const [bizType, setBizType] = useState(bizTypeList[0]);

  const ctx = setContext ? context! : internalContext;
  const setCtx = setContext || setInternalContext;

  const cat = setCategory ? category! : internalCategory;
  const setCat = setCategory || setInternalCategory;

  useEffect(() => {
    if (bizTypeList?.length && category === undefined) {
      setInternalCategory(bizTypeList[0].label);
      setCat(bizTypeList[0].label);
      setBizType(bizTypeList[0]);
    }
  }, []);

  const handleSelectBizType = (data: any) => {
    setInternalCategory(data.label);
    setCat(data.label);
    setBizType(data);
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    clearSearchId();

    storeUserAction(0, UserActionCode.SEARCH);
    await sendUserAction(0);

    if (onSubmitOverride) return onSubmitOverride();

    if (!enableRouting) return;

    const newParams = new URLSearchParams();
    newParams.set("q", ctx.trim());
    if (selectedLocation) newParams.set("loc", selectedLocation.city);
    newParams.set("cat", cat.trim());

    const url = createUrl("/search", newParams);
    router.push(url);
  }

  return (
    <form
      role="search"
      aria-label="Search for local services, businesses or professionals"
      onSubmit={handleSubmit}
      className={`flex flex-col md:flex-row gap-3 bg-white bg-opacity-20 rounded-lg shadow-lg p-3 ${className}`}
    >
      {/* Hidden label for accessibility (screen readers) */}
      <label htmlFor="search-query" className="sr-only">
        Search for services, businesses, professionals in your area
      </label>

      <div className="relative flex w-full items-center">
        <input
          id="search-query"
          name="q"
          autoComplete="off"
          placeholder="What are you looking for? e.g., salons, turfs..."
          className="search-bar-input-field-style pr-12"
          value={ctx}
          onChange={(e) => setCtx(e.target.value)}
        />

        {ctx && (
          <div
            onClick={() => setCtx("")}
            role="button"
            aria-label="Clear search"
            className="
              absolute right-4
              h-6 w-6
              flex items-center justify-center
              rounded-full
              text-gray-600
              cursor-pointer
              transition
              hover:bg-gray-200
              hover:text-gray-800"
          >
            ✕
          </div>
        )}
      </div>

      {showCategoryDropDown && (
        <div className="relative  md:w-1/4 min-w-[250px] md:min-w-[300px]">
          <label htmlFor="category-select" className="sr-only">
            Select service category
          </label>

          <CategoryDropdown
            businessTypes={bizTypeList}
            category={internalCategory}
            setBizType={(e) => handleSelectBizType(e)}
            selectedBizType={bizType.id}
          />

          <div className="absolute right-12 top-1/2 -translate-y-1/2 h-8 w-px bg-gray-300 pointer-events-none" />

          <div className="absolute right-0 mr-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <ChevronDown className="w-5 h-5 text-gray-500" aria-hidden="true" />
          </div>
        </div>
      )}

      <button
        type="submit"
        className="search-bar-button btn-shimmer btn-border-remove flex items-center justify-center gap-2 min-w-[120px]"
        aria-label="Search now"
      >
        <Search className="w-4 h-4" aria-hidden="true" />
        <span>Search</span>
      </button>

      <p id="search-instruction" className="sr-only">
        Press enter or click search to find local businesses in{" "}
        {selectedLocation?.city || "Chennai"}
      </p>
    </form>
  );
}
