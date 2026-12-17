import { Amenities, BizInfo } from "@/types/BizInfo";
import { SquareBackgroundIcon } from "@/lib/utils/SquareBackgroundIcon";
import { AmenitiesIcon } from "../../icons/Icons";
import { AmenitiesSectionProps } from "@/types/HomeViewModel";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

const defaultAmenities: Amenities[] = [
  { code: "SB", name: "Snack Bar", info: "Coffee machine" },
  { code: "PBR", name: "Private Bridal Room", info: "100 Square ft." },
  { code: "KA", name: "Kids Area", info: "" },
  { code: "PF", name: "Pets Friendly", info: "" },
  { code: "AC", name: "Airconditioned", info: "" },
  { code: "CP", name: "Car Park", info: "10 Slots" },
  { code: "LT", name: "Lift", info: "" },
];

export default function AmenitiesSection({
  id,
  bizData,
}: AmenitiesSectionProps) {
  const amenitiesList =
    bizData?.amenities && bizData.amenities.length > 0 ? bizData.amenities : [];

  if (amenitiesList.length === 0) return null;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;

  return (
    <ProfileSectionCard
      id={id}
      primaryTitle="Extra Amenities"
      secondaryTitle={`Facilities available at this ${bizData.bizType?.toLowerCase() || "business"} in ${city}`}
    >
      {" "}
      <ul
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1 md:gap-4"
        role="list"
        aria-label="List of amenities and facilities"
      >
        {amenitiesList.map((data, i) => (
          <li
            key={i}
            className="flex flex-row items-center justify-start gap-2 pb-3 text-center"
          >
            <SquareBackgroundIcon
              colorScheme={bizData.business.profile.colorScheme}
              svgIcon={
                <AmenitiesIcon
                  code={data.code}
                  color={bizData.business.profile.colorScheme.primary}
                />
              }
              showBg={true}
            />
            <div className="flex flex-col items-start justify-start text-start">
              <span className="text-black text-[14px] md:text-[16px] font-medium line-clamp-2">
                {data.name}
              </span>
              {data.info && (
                <span className="text-primary text-xs">{data.info}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </ProfileSectionCard>
  );
}
