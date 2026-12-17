import { useState, useEffect, useRef } from "react";
import { BsFunnel, BsStarFill } from "react-icons/bs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getBizTypeCategoryList, getBizTypeNameList, RatingFilter } from "@/enums";
import CategoryFilterGroup from "./CategoryFilterGroup";
import FilterActions from "./FIlterActions";
import FilterHeader from "./FilterHeader";
import RangeFilterGroup from "./RangeFilterGroup";
import RatingFilterGroup from "./RatingFilterGroup";
import ServiceTypeFilterGroup from "./ServiceTypeFilterGroup";
import PriceCategoryFilter from "./PriceCategoryFilter";
import { PriceCategoryConstants, ServiceConstants } from "@/lib/utils/Constant";
import { distance } from "framer-motion";
import { useLocation } from "@/context/LocationContext";
import utils, { getCurrency } from "@/lib/utils/utils";


export default function FilterPanel({ onApplyFilters, onClearFilters }) {
  const [isOpen, setIsOpen] = useState(false);
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);

  useEffect(() => {
    const handleTouchStart = (e) => {
      touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchMove = (e) => {
      touchEndX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = () => {
      if (!touchStartX.current || !touchEndX.current) return;

      const swipeDistance = touchEndX.current - touchStartX.current;

      // 👉 swipe right to open (from left edge)
      if (!isOpen && touchStartX.current < 40 && swipeDistance > 80) {
        setIsOpen(true);
      }

      // 👈 swipe left to close
      if (isOpen && swipeDistance < -80) {
        setIsOpen(false);
      }

      touchStartX.current = null;
      touchEndX.current = null;
    };

    document.addEventListener("touchstart", handleTouchStart);
    document.addEventListener("touchmove", handleTouchMove);
    document.addEventListener("touchend", handleTouchEnd);

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isOpen]);

  return (
    <>
  {/* Backdrop */}
  {isOpen && (
    <div
      className="fixed inset-0 z-40 bg-black/30 lg:hidden"
      onClick={() => setIsOpen(false)}
    />
  )}

  <div className="searchingSidebar xl:pe-5">
    <div
      className={`
        offcanvas-menu fixed inset-y-0 left-0 w-80 bg-white
        transform transition-transform duration-300 z-50
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:z-auto lg:w-auto lg:transform-none
        overflow-y-auto pb-20 lg:pb-0
      `}
      id="filterSlider"
    >
      <FilterContent
        onApplyFilters={onApplyFilters}
        onClearFilters={onClearFilters}
        setIsOpen={setIsOpen}
      />
    </div>
  </div>

  {/* Bottom open button */}
  <button
    onClick={() => setIsOpen(!isOpen)}
    className="fixed inset-x-0 bottom-0 z-50 lg:hidden flex items-center justify-center gap-2 
    bg-blue-100 border-t border-gray-200 px-6 py-2 text-gray-800 font-medium text-base shadow-xl" //pb-[max(1rem,env(safe-area-inset-bottom))]
  >
    <BsFunnel />
    Filter Options
  </button>
</>
  );

  //   <>
  //     <div className={`${open ? "translate-x-0" : "-translate-x-full}"}`}>
  //       <FilterContent
  //         onApplyFilters={onApplyFilters}
  //         onClearFilters={onClearFilters}
  //       />

  //       <button
  //         onClick={() => setOpen(true)}
  //         className="fixed bottom-0 z-[50] lg:hidden filterButtons"
  //       >
  //         <BsFunnel className="" />
  //         Filter Options
  //       </button>
  //     </div>
  //   </>
  // );
}

export function FilterContent({ onApplyFilters, onClearFilters, setIsOpen }) {
  const searchParams = useSearchParams();
 
  const [selectedBizType, setSelectedBizType] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string[]>([]);
  // const [selectedRating, setSelectedRating] = useState<RatingFilter>();
  const [selectedServiceType, setselectedServiceType] = useState<string[]>([]);
  const [selectedDistanceFilter, setSelectedDistanceFilter] = useState<number>(0);
  const [selectedPriceCategory, setSelectedPriceCategory] = useState<string>('');
  const { location: geoLocation } = useLocation();

  useEffect(() => {
    const catParam = searchParams?.get("cat");    
    if (catParam) setSelectedBizType(catParam);
  }, [searchParams]);

  

  const handleDistanceChange = (value: number) => {
    setSelectedDistanceFilter(value)
  };

  // const handleSelectedRating = (value: RatingFilter) => {
  //   setSelectedRating(value)
  // };
  const handleSelectedBizType = (value: string) => {
    setSelectedBizType(value)
  };
 
  const handleSelectedPriceCategory = (value: string) => {
    setSelectedPriceCategory(value)
  };

  
  const priceCategoryListByCountry = (count = 3): string[] => {
  const currency = getCurrency(geoLocation?.country ?? "IN");
  return Array.from({ length: count }, (_, i) =>
    currency.repeat(i + 1)
  );
};

useEffect(() => {
  if (!selectedPriceCategory) {
    const categories = priceCategoryListByCountry();
    setSelectedPriceCategory(categories[2]);
  }
}, []);
  
  return (
    <div className="offcanvas-body overflow-x-hidden p-4 lg:p-0">
      <div className="search-inner">
        <FilterHeader setIsOpen={setIsOpen} />

        <div className="overflow-x-hidden p-4 lg:p-0" id="filterSliderLabel">
          <div className="searchInner">
            <div className="search-inner">
              {/* <RatingFilterGroup
                selectedRating={selectedRating}
                setSelectedRating={(rating: RatingFilter) =>
                  handleSelectedRating(rating)
                }
              /> */}

              {/* <CategoryFilterGroup
                categories={getBizTypeCategoryList()}
                selectedBizType={selectedBizType}
                setSelectedBizType={(category: string) =>
                  handleSelectedBizType(category)
                }
              /> */}

              <RangeFilterGroup
                title="Distance Filter in"
                defaultValue={10}
                onChange={(distance: number) => {
                  handleDistanceChange(distance);
                }}
              />

              <PriceCategoryFilter
                categories={priceCategoryListByCountry()}
                selectedPriceCategory={selectedPriceCategory}
                setSelectedPriceCategory={(priceCat: string) =>
                  handleSelectedPriceCategory(priceCat)
                }
              />


              {/* <ServiceTypeFilterGroup
                services={ServiceConstants.SERVICES}
                selectedServices={selectedServiceType}
                setselectedServices={setselectedServiceType}
              /> */}

              <FilterActions
                onApply={() =>{
                  setIsOpen(false);
                  onApplyFilters({
                    bizType: selectedBizType,
                    cities: selectedCity,
                    // rating: selectedRating,
                    serviceType: selectedServiceType,
                    priceCategory: selectedPriceCategory,
                    distance: selectedDistanceFilter,
                  });
                }                  
                }
                onClear={() => {
                  setSelectedBizType("");
                  // setSelectedRating(undefined);
                  setSelectedCity([]);
                  setselectedServiceType([]);
                  setSelectedPriceCategory("");
                  setSelectedDistanceFilter(0);
                  onClearFilters();
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
