"use client";
import { useEffect, useState } from "react";
import { BizInfo, ServiceProps, ColorScheme } from "@/types/BizInfo";
import { ImgContainer } from "./ImgContainer";
import { UserActionCode } from "@/types/UserAction";
import AppColor from "@/lib/config/AppColors";
import AppString from "@/lib/config/AppString";
import { storeUserAction } from "@/lib/utils/utils";
import { useCart } from "@/context/cart_context";
import { srvcErrorToast, srvcSuccessToast } from "@/lib/utils/helpers";
import { CircleCheck } from "lucide-react";
import CartDialog from "@/app/(routes)/[slug]/components/CartDialog";
import { useRouter } from "next/navigation";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";

export const ServiceCardV1 = ({
  bizData,
  service,
  colorScheme,
  canBook,
  bizSlug,
}: {
  bizData: BizInfo;
  service: ServiceProps;
  colorScheme: ColorScheme;
  canBook: boolean;
  bizSlug: string;
}) => {
  const isMobile = useMediaQuery(breakpoints.mobile);

  const cartService = useCart();

  const [isSelected, setIsSelected] = useState(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const router = useRouter();
  const notes = "Would like to enquire on the price of this item";

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || "Business";

  const onAskClick = () => {
    if (!shouldShowPrice(service.price)) {
      if (!cartService.isSelected(service.id)) {
        addItemToCart(
          service.id,
          service.name,
          service.price,
          service.duration,
        );
      }
      handleAskEnq();
    }
  };

  const handleAskEnq = () => {
    storeUserAction(bizData.bizId, UserActionCode.ENQ_INIT);
    if (isMobile) {
      const path = `/${bizData.slug}/enquiry?ask=true`;
      router.replace(path);
    } else {
      setIsOpen(!isOpen);
    }
  };

  const addItemToCart = (
    id: number,
    name: string,
    price: number,
    duration: number,
  ) => {
    try {
      if (cartService.isSelected(id)) {
        cartService.removeItem(id);
        srvcErrorToast({ message: AppString.ServiceRemoved + " - " + name });
      } else {
        cartService.addItem({
          id: id,
          name: name,
          price: price,
          duration: duration,
        });
        srvcSuccessToast({ message: AppString.ServiceAdded + " - " + name });
        storeUserAction(bizData.bizId, UserActionCode.SERVICE_CC, { id: id });
      }
      setIsSelected(cartService.isSelected(id));
    } catch (error) {
      alert((error as Error).message);
    }
  };

  useEffect(() => {
    setIsSelected(cartService.isSelected(service.id));
  }, [cartService, service.id]);

  const selectedTextColor = colorScheme.onCard;
  const selectedBgColor = colorScheme.cardBg;
  const selectedPrimaryTextColor = colorScheme.primary;
  const backgroundColor = colorScheme.primaryBgVeryLight;

  function shouldShowPrice(price: unknown): boolean {
    if (price == null) return false;

    const str = String(price).trim();
    const digitsOnly = str.replace(/[^0-9]/g, "");

    if (digitsOnly.length === 0) return true;

    const numericValue = Number(digitsOnly);
    return numericValue > 0;
  }

  return (
    <>
      <article
        className={`relative flex ${isSelected ? "border-[3.0px]" : "border-[1.0px]"
          } gap-2 rounded-xl justify-center h-[100px] md:h-[115px] lg:h-[135px] select-none cursor-pointer hover:shadow-md transition-shadow`}
        style={{
          borderColor: colorScheme.primaryMidTone,
          backgroundColor: selectedBgColor,
          boxShadow: isSelected
            ? "0 4px 8px rgba(0, 0, 0, 0.2)"
            : "0 1px 2px rgba(0, 0, 0, 0.2)",
        }}
        role="button"
        tabIndex={0}
        aria-label={`Add or remove ${service.name} service – ${shouldShowPrice(service.price) ? service.price : "Ask price"}`}
        onClick={() =>
          canBook &&
          addItemToCart(
            service.id,
            service.name,
            service.price,
            service.duration,
          )
        }
        onKeyDown={(e) => {
          if (canBook && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            addItemToCart(
              service.id,
              service.name,
              service.price,
              service.duration,
            );
          }
        }}
      >
        {isSelected && (
          <div className="absolute -right-3 -top-3">
            <CircleCheck
              className="w-8 h-8 fill-green-500 text-white"
              aria-hidden="true"
            />
          </div>
        )}

        <div
          className="flex rounded-l-xl overflow-hidden"
          style={{ borderColor: colorScheme.primaryMidTone }}
        >
          <ImgContainer
            imgClassName="h-full w-full object-contain md:object-cover"
            className="flex rounded-l-xl overflow-hidden w-[150px] md:w-[180px] lg:w-[200px] h-auto"
            src={service.image}
            alt={`${service.name} – service offered by ${businessName} in ${city} on QTick`}
            color={selectedPrimaryTextColor}
            borderColor={colorScheme.primaryMidTone}
            backgroundColor={backgroundColor}
            placeHolderStr={service.qCode?.toUpperCase() || "SRV"}
          />
        </div>

        <div className="flex flex-col rounded-r-lg w-full h-full content-between items-center justify-center px-3">
          <h3
            className="service-header line-clamp-1 tracking-wide text-base md:text-[17px] font-bold text-left leading-tight"
            style={{ color: selectedTextColor }}
          >
            {service.name}
          </h3>

          <div className="flex flex-col justify-end content-end items-center">
            {service.duration != null && service.duration > 0 && (
              <div className="flex justify-center items-center gap-1">
                <p
                  className="card-details font-medium text-sm"
                  style={{ color: selectedTextColor }}
                >
                  {service.duration}
                </p>
                <p
                  className="text-xs font-normal"
                  style={{ color: selectedTextColor }}
                >
                  mins
                </p>
              </div>
            )}

            <div
              onClick={(e) => {
                e.stopPropagation();
                onAskClick();
              }}
              className={`mt-1 md:mt-2 px-1.5 md:px-3 rounded-full border-[0.5px] border-gray-500
                transition-all duration-200 ease-in-out cursor-pointer hover:scale-105 hover:shadow-sm active:scale-100`}
              style={{
                backgroundColor: shouldShowPrice(service.price)
                  ? AppColor.white
                  : AppColor.primary,
              }}
              role="button"
              tabIndex={0}
              aria-label={
                shouldShowPrice(service.price)
                  ? `Price: ${service.price}`
                  : "Ask price for this service"
              }
            >
              <p
                className="flex px-1 py-0 text-[14px] md:text-[15px] font-medium"
                style={{
                  color: shouldShowPrice(service.price)
                    ? selectedTextColor
                    : AppColor.white,
                }}
              >
                {shouldShowPrice(service.price) ? `${service.price}` : "Ask"}
              </p>
            </div>
          </div>
        </div>
      </article>

      {isOpen && (
        <CartDialog
          bizId={bizData.bizId}
          countryCode={bizData.business.addressCountry}
          open={isOpen}
          onClose={() => setIsOpen(false)}
          enqSpecific={true}
          slugName={bizData.slugName || bizData.slug}
          colorScheme={bizData.business.profile.colorScheme}
          askNotes={notes}
          canBook={bizData.allowBooking}
          requiresPayment={bizData.features?.requiresPayment ?? true}
        />
      )}
    </>
  );
};
