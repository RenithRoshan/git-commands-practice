"use client";
import { useEffect, useState } from "react";
import "swiper/css";
import "swiper/css/autoplay";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { BizInfo, ServiceGroupProps } from "@/types/BizInfo";
import { UserActionCode } from "@/types/UserAction";
import ExpandableHorizontalGridView from "@/app/ui/components/ExpandableHorizontalGridView";
import { storeUserAction } from "@/lib/utils/utils";
import { normalizeString } from "@/lib/utils/helpers";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { getCountryByCurrencySymbol } from "@/lib/data/countries";
import { ServiceGroupCardV3 } from "./ServiceGroupCardV3";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { ServiceGroupCardV2 } from "./ServiceGroupCardV2";
import { ServiceCard } from "../../ServiceCard";
import { ServiceGroupCard } from "./ServiceGroupCard";
import { useRouter } from "next/navigation";

export default function ServicesClient({
  id,
  bizData,
}: {
  id: string;
  bizData: BizInfo;
}) {
  const isMobile = useMediaQuery(breakpoints.mobile);
  const [selectedGroup, setSelectedGroup] = useState<
    ServiceGroupProps | undefined
  >(bizData.itemGroups[0]);
  const [filteredData, setFilteredData] = useState(bizData.itemGroups);
  const [searchQuery, setSearchQuery] = useState("");

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  const setGroup = (srvcGroup?: ServiceGroupProps) => {
    setTimeout(() => setSelectedGroup(srvcGroup), 0);
    storeUserAction(bizData.bizId, UserActionCode.GROUP_CC, { id: 0 });
  };
    
  const isGroupOnly = bizData.showGroupsOnly ?? false;
  const router = useRouter();

  const onHandleGroup = (serviceGrp) => {
    const decoded = decodeURIComponent(serviceGrp.trim());
    router.push(`${bizData.seoSchema.id}/services?type=${decoded}`)
  }
    

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.trim();
    const query = normalizeString(raw).toLowerCase();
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
      .filter(
        (group): group is NonNullable<typeof group> =>
          group !== null && group.items.length > 0,
      );

    setFilteredData(filtered);

    if (filtered.length > 0) {
      setSelectedGroup(filtered[0]);
    } else {
      setSelectedGroup(undefined);
    }
  };
  const canBook = bizData?.features?.booking??false;

  return (
    <>
    <ProfileSectionCard
      id={id}
      customClass="scroll-mt-36"
      primaryTitle= {isGroupOnly? "OUR GROUPS": "OUR SERVICES"} 
      handleChange={handleSearch}
      searchPlaceHolder="Search services by name"
      secondaryTitle={(isGroupOnly?`Explore the groups in`:`Explore the Wide Range of Services Offered by`) + ` ${businessName} in ${city}`}
    >

      {/* ===================== */}
      {/* ✅ GROUPS ONLY (GRID) */}
      {/* ===================== */}
      {isGroupOnly ? (
        filteredData.length > 0 ? (
          <div className="w-full flex justify-center">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4 gap-4
             md:gap-6 max-w-6xl w-full">
              {filteredData.filter(group => group.items.length > 0)
                .map((srvcGroup, index) => (
                  <div key={srvcGroup.name}>
                    <ServiceGroupCard
                      name={srvcGroup.name}
                      srvcCount={srvcGroup.items.length}
                      index={index}
                      colorScheme={bizData.business.profile.colorScheme}
                      imageSrc={srvcGroup.image}
                      onClick={() => onHandleGroup(srvcGroup.name.toLowerCase())}
                    />
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-500 mt-8 text-lg">
            No service groups found for{" "}
            <strong>"{searchQuery}"</strong>
          </p>
        )
      ) : (
        /* ===================== */
        /* ✅ EXISTING UI */
        /* ===================== */
        <div className="flex flex-col gap-4">

          {/* 🔹 GROUP CAROUSEL */}
          {bizData.itemGroups.length > 1 && filteredData.length > 0 && (
            <nav
              className="gd-carousel-wrapper"
              aria-label="Service group categories"
            >
              <Swiper
                spaceBetween={12}
                modules={[Autoplay]}
                grabCursor
                watchOverflow
                centeredSlides={false}
                slidesPerGroupAuto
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
                      className="!w-[35%] sm:!w-[120px]"
                      key={index}
                    >
                      <div
                        className="btn-border-remove"
                        onClick={() => setGroup(srvcGroup)}
                        role="button"
                        tabIndex={0}
                        aria-pressed={
                          selectedGroup?.name === srvcGroup.name
                        }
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
                            colorScheme={
                              bizData.business.profile.colorScheme
                            }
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
                            colorScheme={
                              bizData.business.profile.colorScheme
                            }
                            ImageSrc={srvcGroup.image}
                          />
                        )}
                      </div>
                    </SwiperSlide>
                  )
                )}
              </Swiper>
            </nav>
          )}

          {/* 🔹 SERVICES GRID */}
          {selectedGroup ? (
            selectedGroup.items.length > 0 ? (
              <div id="selected-services" className="scroll-mt-24">
                <ExpandableHorizontalGridView
                  seoSchemaId={bizData.seoSchema.id}
                  items={selectedGroup.items}
                  initialRows={isMobile ? 3 : 4}
                  colorScheme={bizData.business.profile.colorScheme}
                  renderItem={(item, index) => (
                    <ServiceCard
                      key={index}
                      bizData={bizData}
                      service={item}
                      colorScheme={
                        bizData.business.profile.colorScheme
                      }
                      canBook={canBook}
                      name={item.name}
                      ImageSrc={item.image}
                      index={index}
                    />
                  )}
                  className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4 gap-4 md:gap-8"
                  bizId={bizData.bizId}
                />
              </div>
            ) : (
              <p className="text-center text-gray-500 mt-8 text-lg">
                No services available for{" "}
                <strong>"{searchQuery}"</strong> in this group
              </p>
            )
          ) : filteredData.length === 0 ? (
            <p className="text-center text-gray-500 mt-8 text-lg">
              No services found matching{" "}
              <strong>"{searchQuery}"</strong>
            </p>
          ) : null}
        </div>
      )}
    </ProfileSectionCard>

    {/* 🔹 SEO Schema */}
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "@id":
            typeof window !== "undefined" ? window.location.href : "",
          name: bizData.name,
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Services Offered",
            itemListElement: bizData.itemGroups.flatMap((group) =>
              group.items.map((s) => ({
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: s.name,
                  description: s.description || "",
                  price: s.price || "",
                  priceCurrency: getCountryByCurrencySymbol(
                    bizData.business.priceCurrency
                  ),
                },
              }))
            ),
          },
        }),
      }}
    />
  </>
  );
}
