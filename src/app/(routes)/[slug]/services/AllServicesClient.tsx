"use client";
import { useEffect, useState } from "react";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { ServiceGroupProps } from "@/types/BizInfo";
import "swiper/css";
import "swiper/css/autoplay";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { normalizeString } from "@/lib/utils/helpers";
import { SearchBoxV2 } from "@/app/ui/components/SearchBox";
import FloatingCart from "../components/FloatingCart";
import { ServiceGroupCardV3 } from "@/app/ui/components/sections/ServicesSection/ServiceGroupCardV3";
import { ServiceCard } from "@/app/ui/components/ServiceCard";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { ServiceGroupCardV2 } from "@/app/ui/components/sections/ServicesSection/ServiceGroupCardV2";
import { useSearchParams } from "next/navigation";
import { BackButton } from "@/app/ui/components/sections/GallerySection/BackButton";
import { BackArrowIcon } from "@/app/ui/components/icons/Icons";

export default function AllServicesClient({ bizData, services }) {
  const [selectedGroup, setSelectedGroup] = useState<
    ServiceGroupProps | undefined
  >(bizData.itemGroups[0]);
  const [filteredData, setFilteredData] = useState(services);
  const [searchQuery, setSearchQuery] = useState("");
  const isMobile = useMediaQuery(breakpoints.mobile);
  const setGroup = (srvcGroup?: ServiceGroupProps) => {
    setTimeout(() => setSelectedGroup(srvcGroup), 0);
    storeUserAction(bizData.bizId, UserActionCode.GROUP_CC, { id: 0 });
  };

  const runSearch = (rawValue: string) => {
    const query = normalizeString(rawValue.trim()).toLowerCase();
    setSearchQuery(query);

    if (!query) {
      setFilteredData(bizData.itemGroups);
      setSelectedGroup(bizData.itemGroups[0] || undefined);
      return;
    }

    const filtered = bizData.itemGroups
      .map((group) => {
        const groupNameMatches = normalizeString(group.name)
          .toLowerCase()
          .includes(query);

        const filteredServices = group.items.filter(
          (service) =>
            normalizeString(service.name).toLowerCase().includes(query) ||
            (service.description &&
              normalizeString(service.description)
                .toLowerCase()
                .includes(query)),
        );

        if (groupNameMatches) {
          return { ...group, items: group.items };
        } else if (filteredServices.length > 0) {
          return { ...group, items: filteredServices };
        }

        return null;
      })
      .filter((group): group is NonNullable<typeof group> => group !== null);

    setFilteredData(filtered);
    setSelectedGroup(filtered.length > 0 ? filtered[0] : undefined);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    runSearch(e.target.value.trim());
  };

  const primaryLightest = bizData.business.profile.colorScheme.primaryLightest;

  const searchParams = useSearchParams();
  const serviceGrp = searchParams.get("type");

  useEffect(() => {
    if (serviceGrp != null) {
      runSearch(serviceGrp);
    }
  }, [serviceGrp]);

  return (
    <div style={{ backgroundColor: primaryLightest }} className="min-h-screen">
      <div className="fixed top-0 left-0 w-full z-50">
        <BizNavBar bizData={bizData} initialSticky />
      </div>

      <div className="relative top-[40px] md:top-[50px]">
        <BackButton className="text-black" />

        <div className="px-4 md:container flex flex-col mb-20">
          <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-8">
            <div className="flex-col">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                Our Services
              </h1>
              <p className="mt-1 text-gray-600 text-sm md:text-base">
                Explore all available services and pricing
              </p>
            </div>
            <div className="w-full md:w-auto md:min-w-[500px]">
              <SearchBoxV2
                value={searchQuery}
                handleChange={handleSearch}
                placeholder="Search..."
              />
            </div>
          </div>

          <div className="flx flex-col ">
            {bizData.itemGroups.length > 1 && filteredData.length > 0 && (
              <nav
                className="gd-carousel-wrapper"
                aria-label="Service group categories"
              >
                <Swiper
                  className=""
                  spaceBetween={12}
                  modules={[Autoplay]}
                  grabCursor
                  watchOverflow
                  centeredSlides={false}
                  slidesPerGroupAuto
                  // autoplay={{
                  //   delay: 5000,
                  //   disableOnInteraction: false,
                  //   pauseOnMouseEnter: true,
                  // }}
                  breakpoints={{
                    0: { slidesPerView: "auto", loop: false },
                    640: { slidesPerView: "auto", loop: false },
                    768: { slidesPerView: "auto" },
                  }}
                  aria-label="Popular service categories carousel"
                >
                  {filteredData.map(
                    (srvcGroup: ServiceGroupProps, index: number) => (
                      <SwiperSlide
                        className="!w-[30%] sm:!w-[120px]"
                        key={index}
                      >
                        <div
                          className="btn-border-remove"
                          onClick={() => setGroup(srvcGroup)}
                          role="button"
                          tabIndex={0}
                          aria-pressed={selectedGroup?.name === srvcGroup.name}
                          aria-label={`View ${srvcGroup.name} services (${srvcGroup.items.length} available)`}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setGroup(srvcGroup);
                            }
                          }}
                        >
                          {isMobile ? (
                            <ServiceGroupCardV2
                              id={index}
                              group={srvcGroup}
                              isSelected={
                                selectedGroup?.name.toLowerCase() ===
                                srvcGroup.name.toLowerCase()
                              }
                              colorScheme={bizData.business.profile.colorScheme}
                            />
                          ) : (
                            <ServiceGroupCardV3
                              name={srvcGroup.name}
                              srvcCount={srvcGroup.items.length}
                              index={index}
                              isSelectedGrp={
                                selectedGroup?.name.toLowerCase() ===
                                srvcGroup.name.toLowerCase()
                              }
                              colorScheme={bizData.business.profile.colorScheme}
                              ImageSrc={srvcGroup.image}
                            />
                          )}
                        </div>
                      </SwiperSlide>
                    ),
                  )}
                </Swiper>
              </nav>
            )}

            {selectedGroup ? (
              selectedGroup.items.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full pt-8">
                  {selectedGroup.items.map((item, index) => (
                    <ServiceCard
                      key={index}
                      bizData={bizData}
                      service={item}
                      colorScheme={bizData.business.profile.colorScheme}
                      canBook={!!bizData?.features?.booking}
                      name={item.name}
                      ImageSrc={item.image}
                      index={index}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 mt-8 text-lg">
                  No services available for{" "}
                  <strong>{`"${searchQuery}"`}</strong>
                </p>
              )
            ) : filteredData.length === 0 ? (
              <p className="text-center text-gray-500 mt-8 text-lg">
                No services available for <strong>{`"${searchQuery}"`}</strong>
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <FloatingCart bizData={bizData} replaceRouter={true} />
    </div>
  );
}
