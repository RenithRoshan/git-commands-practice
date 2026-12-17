"use client";

import Image from "next/image";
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
import { color } from "framer-motion";
import { PriceVisbility } from "@/enums/PriceVisibility";
import { CannotBookDialog } from "./cannotBookDialog";

type ServiceCardProps = {
  name: string;
  ImageSrc: string;
  index: number;
  colorScheme: ColorScheme;
  bizData: BizInfo;
  service: ServiceProps;
  canBook: boolean;
};

export function ServiceCard({
  name,
  ImageSrc,
  index,
  colorScheme,
  bizData,
  service,
  canBook,
}: ServiceCardProps) {
  const isMobile = useMediaQuery(breakpoints.mobile);
  const cartService = useCart();
  const router = useRouter();

  const [isSelected, setIsSelected] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const priceVisbility =
    PriceVisbility.isShow(bizData.business.profile.priceVisibility) &&
    validatePrice(service.price);

  const notes = "Would like to enquire on the price of this item";
  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || "Business";

  const initials =
    typeof name === "string" && name.length > 0
      ? name
          .split(" ")
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
      : "O";

  function validatePrice(price: unknown): boolean {
    if (price == null || String(price).trim() === "") return false;

    const digitsOnly = String(price).replace(/[^0-9]/g, "");

    if (digitsOnly.length === 0) return false;

    return Number(digitsOnly) > 0;
  }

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
        cartService.addItem({ id, name, price, duration });
        srvcSuccessToast({ message: AppString.ServiceAdded + " - " + name });
        storeUserAction(bizData.bizId, UserActionCode.SERVICE_CC, { id });
      }
      setIsSelected(cartService.isSelected(id));
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleAskEnq = () => {
    storeUserAction(bizData.bizId, UserActionCode.ENQ_INIT);
    if (isMobile) {
      router.replace(`/${bizData.slug}/enquiry?ask=true`);
    } else {
      setIsOpen((prev) => !prev);
    }
  };

  const onAskClick = () => {
    if (!priceVisbility) {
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

  useEffect(() => {
    setIsSelected(cartService.isSelected(service.id));
  }, [cartService, service.id]);

  // Shared color tokens
  const bgColor = isSelected
    ? colorScheme.primaryLight
    : colorScheme.primaryBgLight;
  const borderColor = isSelected
    ? colorScheme.primaryMidTone
    : colorScheme.primaryBg;
  const contentBgColor = colorScheme.cardBg;
  const onContentBg = colorScheme.onCard;
  const initialsColor = isSelected
    ? colorScheme.primaryLight
    : colorScheme.primaryMidTone;
    
  const { isOpenWarningInfo, reason, showDialog, hideDialog } = useCannotBookDialog();

  // Shared card props
  const cardProps = {
    role: "button" as const,
    tabIndex: canBook ? 0 : -1,
    "aria-pressed": isSelected,
    "aria-disabled": !canBook,
    "aria-label": `${isSelected ? "Remove" : "Add"} ${service.name} – ${
      priceVisbility ? service.price : "Ask price"
    }`,
    onClick: () => {
      if (!canBook) {
        showDialog();
        return;
      }
      addItemToCart(service.id, service.name, service.price, service.duration);
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!canBook) {
        showDialog();
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();        
        addItemToCart(service.id, service.name, service.price, service.duration);
      }
    },
  };

  // Shared price
  const priceView = ({ priceCheck }) => {
    const priceTextBg = colorScheme.cardBg;
    const askBg = colorScheme.primaryLight;
    const onAskBg = colorScheme.onPrimary;

    return (
      <div
        onClick={(e) => {
          if (!priceCheck) {
            e.stopPropagation();
            onAskClick();
          }
        }}
        className={`btn-border-remove ${priceCheck ? "cursor-text" : "px-2 cursor-pointer rounded-md"}`}
        style={{
          backgroundColor: priceCheck ? priceTextBg : askBg,
        }}
        role="button"
        tabIndex={0}
        aria-label={
          priceCheck ? `Price: ${service.price}` : "Ask price for this service"
        }
      >
        <p
          className="text-[13px] md:text-[15px] font-medium leading-snug"
          style={{
            color: priceCheck ? onContentBg : onAskBg,
          }}
        >
          {priceCheck && validatePrice(service.price) ? service.price : "Ask"}
        </p>
      </div>
    );
  };

  const priceAndDuration = (
    <div className="flex w-full flex-col items-center justify-center gap-1 md:gap-2 md:py-2">
      <h3
        className="w-full text-[13px] font-semibold text-center leading-tight tracking-wide break-words line-clamp-2"
        style={{ color: onContentBg }}
      >
        {(name || "Others").toUpperCase()}
      </h3>
      <div className="flex w-full items-center justify-center text-center">
        <div className="w-full flex flex-row items-center justify-center text-center gap-2">
          {priceView({ priceCheck: priceVisbility })}

          {service.duration != null && service.duration > 0 && (
            <>
              {/* Vertical Divider */}
              <div
                className="w-px self-stretch min-h-[12px] rounded-full opacity-40"
                style={{ backgroundColor: onContentBg }}
              />
              <p
                className="text-[13px] md:text-[15px] font-medium leading-snug"
                style={{ color: onContentBg }}
              >
                {service.duration} mins
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const content = (
    <div className=" flex flex-col h-full">
      {/* content above */}
      <div className="mb-8 py-2 md:p-2">{priceAndDuration}</div>

      {/* fixed bottom button */}
      <div
        {...cardProps}
        style={
          {
            borderColor: canBook ? (isSelected ? AppColor.red : colorScheme?.primary) : AppColor.grey_dark ,
            color: canBook ? (isSelected ? AppColor.red : colorScheme?.primary) : AppColor.grey_dark ,
            backgroundColor: colorScheme?.primaryBgLight,
            "--hover-color": AppColor.white,
            "--hover-bg": canBook ? (isSelected ? AppColor.red : colorScheme?.primary) : AppColor.grey_dark ,
          } as React.CSSProperties
        }
        className={`
        group flex items-center justify-center gap-1
        rounded-full border px-3 py-0.5
        font-semibold text-sm select-none
        transition-all duration-200
        hover:bg-[var(--hover-bg)]
        hover:text-[var(--hover-color)]
        hover:border-[var(--hover-bg)]
        btn-border-remove
        absolute bottom-2 right-2
        ${canBook ? "cursor-pointer" : "opacity-50 cursor-default"}
        ${canBook ? "hover:scale-105 active:scale-95" : ""}
      `}
      >
        {isSelected ? (
          <>
            {/* Trash icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <rect x="6" y="6" width="12" height="14" rx="2" />
              <path d="M10 11v6M14 11v6" />
            </svg>

            <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-[60px] transition-all duration-200 text-xs">
              Remove
            </span>
          </>
        ) : (
          <>
            {/* Add icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>

            <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-[60px] transition-all duration-200 text-xs">
              Add
            </span>
          </>
        )}
      </div>
      <CannotBookDialog
        open={isOpenWarningInfo}
        onClose={hideDialog}
        reason={reason}
      />
    </div>
  );

  return (
    <>
      <div className="relative w-full h-full ">
        {isSelected && (
          <div className="absolute -right-2 -top-2 z-10 ">
            <CircleCheck
              className="w-8 h-8 drop-shadow rounded-full"
              aria-hidden="true"
              style={{
                color: colorScheme.onPrimary,
                backgroundColor: colorScheme.primary,
              }}
            />
          </div>
        )}

        {isMobile ? (
          <div
            className={`relative w-full h-full overflow-hidden rounded-lg select-none cursor-pointer hover:shadow-md transition-shadow ${
              isSelected ? "border-[3px]" : "border-[1px]"
            }`}
            style={{
              backgroundColor: contentBgColor,
              borderColor,
              boxShadow: isSelected
                ? "0 4px 8px rgba(0,0,0,0.2)"
                : "0 1px 2px rgba(0,0,0,0.1)",
            }}
          >
            <div className="relative w-full h-[140px] shrink-0">
              {ImageSrc ? (
                <Image
                  src={ImageSrc}
                  fill
                  sizes="50vw"
                  className="object-cover"
                  alt={name}
                  priority={index < 6}
                />
              ) : (
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ backgroundColor: colorScheme.background }}
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-base font-semibold"
                    style={{
                      backgroundColor: colorScheme.primaryBgLight,
                      color: initialsColor,
                    }}
                  >
                    {initials}
                  </div>
                </div>
              )}
            </div>
            {content}
          </div>
        ) : (
          <div
            className={`relative flex rounded-xl
            h-[110px] md:h-[120px] lg:h-[140px] ${isSelected ? "border-[3px]" : "border-[1px]"}`}
            style={{
              borderColor: colorScheme.primaryMidTone,
              backgroundColor: contentBgColor,
            }}
          >
            {/* Image → 40% */}
            <div className="basis-[40%] max-w-[40%] min-w-[40%] rounded-l-xl overflow-hidden">
              <ImgContainer
                imgClassName="h-full w-full object-cover"
                className="h-full w-full overflow-hidden rounded-l-xl"
                src={service.image}
                alt={`${service.name} – service offered by ${businessName} in ${city}`}
                color={colorScheme.onPrimaryBg}
                backgroundColor={colorScheme.primaryBgVeryLight}
                placeHolderStr={initials}
              />
            </div>

            {/* Content → 60% */}
            <div className="basis-[60%] max-w-[60%] min-w-[60%] flex items-center justify-center">
              {content}
            </div>
          </div>
        )}
      </div>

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
}

export function useCannotBookDialog() {
  const [isOpenWarningInfo, setIsOpenWarningInfo] = useState(false);
  const [reason, setReason] = useState<string | undefined>();

  const showDialog = (reason?: string) => {
    setReason(reason);
    setIsOpenWarningInfo(true);
  };

  const hideDialog = () => setIsOpenWarningInfo(false);

  return { isOpenWarningInfo, reason, showDialog, hideDialog };
}