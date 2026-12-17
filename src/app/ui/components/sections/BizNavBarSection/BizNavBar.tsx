"use client";
import { BizInfo } from "@/types/BizInfo";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AppColor from "@/lib/config/AppColors";
import AppImages from "@/lib/config/AppImages";
import { MenuItemList } from "../../MenuItemList";
import { BookAppointmentButton } from "../../../../(routes)/[slug]/components/BookAppointmentButton";
import { MenuDrawerButton } from "../../MenuDrawerButton";
import { UserHeader } from "../../layout/navbar/UserHeader";
import { UserMenuList } from "../../layout/navbar/UserMenuList";
import { useBizData } from "@/context/BizProviderContext";
import { usePathname, useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import DeleteBusinessDialog from "../../DeleteBusinessDialog";

export const BizNavBar = ({
  bizData,
  initialSticky,
}: {
  bizData?: BizInfo;
  initialSticky?: boolean;
}) => {
  const { setBizData } = useBizData();

  useEffect(() => {
    if (bizData) setBizData(bizData);
  }, [bizData]);

  const [isSticky, setIsSticky] = useState(initialSticky ?? false);
  const businessNavBarRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const seoSchema = bizData?.seoSchema;
  const ogTitle = bizData?.ogTitle || "QTick";

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSticky(!entry.isIntersecting);
      },
      {
        rootMargin: "-25px 0px 0px 0px",
        threshold: 0,
      },
    );

    if (businessNavBarRef.current) {
      observer.observe(businessNavBarRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const colorSchemeData = bizData?.business?.profile?.colorScheme;
  const bgColor = colorSchemeData?.primaryBgLight;
  const onBgColor = colorSchemeData?.onPrimaryBg;
  const ogName = bizData?.ogTitle || "";
  const ogImage = bizData?.ogImage || bizData?.business?.image || AppImages.noBizLogo;
  const logoBorderColor = colorSchemeData?.primaryBg;
  const nameFirstLetter: string =
    ogName.length > 0 ? ogName.substring(0, 2).toUpperCase() : "";
    const businessMinAddress = [
    bizData?.landmark,
    bizData?.business?.addressLocality,
    bizData?.business?.city,
  ]
    .filter(Boolean)
    .join(", ");

  const pathname = usePathname();
  const router = useRouter();

  const handleClick = () => {
    const target = `/${seoSchema?.id}`;

    if (pathname === target) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push(target);
    }
  };

  return (
    <>
      <div ref={businessNavBarRef} />
      <header
        className={`w-full shadow-none bg-white ${isSticky ? "fixed top-0 inset-x-0 z-50" : "relative py-0"} `}
      >
        <div
          className={`flex items-center justify-between pl-3 pr-1 md:px-8 shadow-sm ${isSticky ? "py-[7px] md:py-[9px]" : "py-[4px]"}`}
          style={{ backgroundColor: bgColor }}
        >
          {/* Left Section (Logo + Title when sticky) */}
          {isSticky && (
            <div
              onClick={handleClick}
              // href={`/${seoSchema?.id}`}
              className="flex items-center gap-2 cursor-pointer"
              aria-label={`Go to ${ogTitle} profile home`}
            >
              <Image
                src={ogImage || AppImages.noBizLogo}
                alt={`${ogTitle} logo – ${bizData?.bizType || "Business"} in ${bizData?.city || "Chennai"} – on QTick`}
                width={52}
                height={52}
                style={{"--border-color": logoBorderColor} as React.CSSProperties}
                className="rounded-lg w-10 h-10 md:w-12 md:h-12 lg:w-13 lg:h-13 shadow-sm ring ring-[var(--border-color)] backdrop-blur-md"
              />
              <div
                className="flex flex-col justify-center"
                style={{ color: onBgColor }}
              >
                <h2 className="logo-title">{ogTitle}</h2>
                <div
                  className="flex items-center gap-1 cursor-pointer"
                  aria-label={`Business location: ${businessMinAddress}`}
                >
                  <MapPin
                    className="w-2 h-2 sm:w-4 sm:h-4 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-xs md:text-sm line-clamp-1 overflow-ellipsis">
                    {businessMinAddress.trim()}.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 
            Navigation Menu 
            Only shown on individual business profile pages. 
            The `bizData` wrapper ensures the application doesn't completely crash 
            when the navbar is rendered on global utility pages (like `/reviews/[category]`)
            which do not carry specific business context.
          */}
          {bizData && (
            <nav
              className={`flex items-center justify-between transition-all duration-300 ${
                isSticky ? "" : "w-full"
              }`}
            >
              <MenuItemList
                classNameUL={`${
                  isSticky
                    ? "hidden lg:flex items-center lg:gap-4 xl:gap-6 mr-8"
                    : "flex items-center justify-around w-full"
                }`}
                bizData={bizData}
                isSticky={isSticky}
              />
              {isSticky && (
                <div className="w-full lg:w-fit flex justify-end items-center">
                  <div
                    className="relative hidden lg:block lg:mr-4 xl:mr-6"
                    ref={profileDropdownRef}
                  >
                    <UserHeader setUserDropOpen={setOpen} />
                    {open && (
                      <div
                        className="absolute w-[200px] top-14 -right-12 mt-2 px-4 py-2 border border-gray-300 
                  rounded-md bg-white shadow-lg space-y-2 min-w-40 select-none"
                      >
                        <UserMenuList
                          bizData={bizData}
                          onDeleteBusiness={() => setDeleteDialogOpen(true)}
                        />
                      </div>
                    )}
                  </div>
                  {bizData?.allowBooking && (
                    <div className="hidden md:block">
                      <BookAppointmentButton bizData={bizData} />
                    </div>
                  )}
                  <MenuDrawerButton bizData={bizData} isSticky={isSticky} />
                </div>
              )}
            </nav>
          )}
        </div>
      </header>

      <DeleteBusinessDialog
        open={deleteDialogOpen}
        slugName={bizData?.slug ?? ""}
        bizName={bizData?.name ?? bizData?.ogTitle}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </>
  );
};
