import { ColorScheme, ServiceGroupProps } from "@/types/BizInfo";
import { ImgContainer } from "../../ImgContainer"; 

export const ServiceGroupCardV2 = ({
  id,
  group,
  isSelected,
  colorScheme,
}: {
  id: number;
  group: ServiceGroupProps;
  isSelected: boolean;
  colorScheme: ColorScheme;
}) => {
  const altText = group.alt
    ? group.alt
    : `${group.name} – ${group.items.length} services available on QTick`;

  const nameFirstLetter: string =
    group.name.length > 0 ? group.name.substring(0, 2).toUpperCase() : "OT";

  const overAllBgColor = isSelected
    ? colorScheme.primaryLight
    : colorScheme.primaryBgLight;    

  const OnBgColor = isSelected
    ? colorScheme.onPrimary
    : colorScheme.onPrimaryBg;

  const overAllBorderColor = isSelected
    ? colorScheme.primaryMidTone
    : colorScheme.primaryBg;

  const initialBg = colorScheme.primaryBgLight;
  const OnInitialBg = colorScheme.onPrimaryBg;

  const capitalizeFirst = (str: string) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  return (
    <article
      className="flex items-center gap-2 rounded-full cursor-pointer 
      pl-1 pr-4 py-1 transition-all duration-200 hover:shadow-md hover:scale-[1.02] border-[1.5px]"
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`Select ${group.name} service group – ${group.items.length} services`}
      style={{
        borderColor: overAllBgColor,
        backgroundColor: overAllBgColor,
      }}
    >
      <div
        className="flex items-center justify-center rounded-full overflow-hidden border w-8 h-8 flex-shrink-0"
        style={{
          borderColor: colorScheme.primaryBg,
          backgroundColor: overAllBgColor,
        }}
      >
        <ImgContainer
          src={group.image}
          alt={altText}
          imgClassName="w-full h-full object-contain md:object-cover"
          className="rounded-full w-full h-full"
          placeHolderStr={nameFirstLetter.toUpperCase()}
          color={OnInitialBg}
          backgroundColor={initialBg}
        />
      </div>

      {/* Text Section */}
      <div className="flex flex-col min-w-0 justify-center items-start"
      style={{ color: OnBgColor}}
      >
        <h3
          className="text-base leading-none font-medium overflow-x-auto whitespace-nowrap scrollbar-hide max-w-full"
        >
          {capitalizeFirst(
            group.name?.length > 0 ? group.name.toUpperCase() : "Others",
          )}
        </h3>

        <p
          className="text-[10px] overflow-x-auto whitespace-nowrap scrollbar-hide max-w-full"
        >
          {group.items.length}{" "}
          {group.items.length > 1 ? "Services" : "Service"}
        </p>
      </div>
    </article>
  );
};
