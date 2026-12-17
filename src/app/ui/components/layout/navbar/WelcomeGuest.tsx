"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { Menu, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UserHeader } from "./UserHeader";
import { UserMenuList } from "./UserMenuList";
import { useBizData } from "@/context/BizProviderContext";
import { usePathname } from "next/navigation";
import { BookAppointmentButton } from "@/app/(routes)/[slug]/components/BookAppointmentButton";
import ExitIcon from "../../alert/ExitIcon";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useCart } from "@/context/cart_context";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import DeleteBusinessDialog from "../../DeleteBusinessDialog";

const WelcomeGuest = () => {
  const {
    user,
    isAuthenticated,
    openLogin,
    openProfile,
    logout,
    openHostContact,
  } = useAuth();

  const isMobile = useMediaQuery(breakpoints.mobile);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const { bizInfo, setBizData } = useBizData();
  const pathname = usePathname();
  const isAddBizPage = pathname === "/addBiz";
  const isBizPage = pathname !== "/";

  const shouldShowAddBiz = !isAddBizPage;

  const [userDropOpen, setUserDropOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Swipe tracking
  const startX = useRef<number | null>(null);
  const endX = useRef<number | null>(null);
  const isDragging = useRef(false);
  const { items } = useCart();

  useEffect(() => {
    console.log("===isBizPage===", isBizPage);
    if (!isBizPage) setBizData(null);
  }, [isBizPage]);

  // Scroll lock when menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  // Handle click outside to close menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  // Handle click outside for profile dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target as Node)
      ) {
        setUserDropOpen(false);
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Touch swipe handler for menu - swipe down to close
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const onTouchStart = (e: TouchEvent) => {
      startX.current = e.touches[0].clientX;
      endX.current = e.touches[0].clientY;
      isDragging.current = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging.current || !mobileMenuRef.current) return;
      // Check if we're at the top of the menu
      if (mobileMenuRef.current.scrollTop === 0) {
        endX.current = e.touches[0].clientY;
      }
    };

    const onTouchEnd = () => {
      if (startX.current === null || endX.current === null) {
        isDragging.current = false;
        return;
      }

      const diffY = (endX.current as number) - (startX.current as number);

      // 👇 Swipe down to close (from top of drawer)
      if (
        isMobileMenuOpen &&
        mobileMenuRef.current?.scrollTop === 0 &&
        diffY > 80
      ) {
        setIsMobileMenuOpen(false);
      }

      startX.current = null;
      endX.current = null;
      isDragging.current = false;
    };

    const menuElement = mobileMenuRef.current;
    if (menuElement) {
      menuElement.addEventListener("touchstart", onTouchStart, false);
      menuElement.addEventListener("touchmove", onTouchMove, false);
      menuElement.addEventListener("touchend", onTouchEnd, false);
    }

    return () => {
      if (menuElement) {
        menuElement.removeEventListener("touchstart", onTouchStart);
        menuElement.removeEventListener("touchmove", onTouchMove);
        menuElement.removeEventListener("touchend", onTouchEnd);
      }
    };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleAddBiz = () => {
    closeMenu();
    storeUserAction(0, UserActionCode.ADD_BIZ);
    openHostContact();
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <>
      {/* 1. Desktop Navigation */}
      <nav className="hidden lg:flex items-center space-x-6 py-1.5 ">
        <div className="flex items-center space-x-6">
          {/* User info in desktop */}
          <div className="relative" ref={profileDropdownRef}>
            <UserHeader setUserDropOpen={setUserDropOpen} />

            {/* USER DROPDOWN */}
            {userDropOpen && (
              <div
                className="absolute w-[200px] top-14 -right-12 mt-2 px-4 py-2 border border-gray-300 
                rounded-md bg-white shadow-lg space-y-2 min-w-40 select-none"
              >
                <UserMenuList
                  setIsMobileMenuOpen={setIsMobileMenuOpen}
                  setUserDropOpen={setUserDropOpen}
                  bizData={bizInfo!}
                  onDeleteBusiness={() => setDeleteDialogOpen(true)}
                />
              </div>
            )}
          </div>

          {/* ADD BIZ BUTTON */}
          {isBizPage && bizInfo ? (
            <BookAppointmentButton bizData={bizInfo} />
          ) : (
            shouldShowAddBiz && (
              <button
                onClick={handleAddBiz}
                className="btn-border-remove p-3 nav-text !text-white text-[13px] btn-primary-fill
              rounded-lg flex items-center transition shadow-md border border-white btn-shimmer"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Biz
              </button>
            )
          )}
        </div>
      </nav>

      {/* 2. Mobile Header */}
      <div className="lg:hidden flex items-center justify-between">
        {!isMobileMenuOpen && (
          <div className="flex flex-row items-center gap-2">
            {isBizPage && bizInfo && !isMobile && (
              <BookAppointmentButton bizData={bizInfo} />
            )}
            <button
              onClick={toggleMobileMenu}
              className="transition text-primary duration-300 rounded-full focus:outline-none focus:ring-4 focus:ring-primary/30 focus:bg-primary/10 p-2"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      {/* 3. Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-[90]"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      {/* 4. Mobile Menu Drawer */}
      <div
        ref={mobileMenuRef}
        className={`
          lg:hidden fixed inset-y-0 right-0 z-[100]  bg-white shadow-xl
          flex flex-col justify-between w-4/6 sm:w-3/6
          transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? `translate-x-0` : "translate-x-full"}
        `}
      >
        {/* Header / Close Button */}
        <div className="flex justify-between bg-primary p-4">
          <p className="text-white text-xl">Menu</p>
          <button onClick={() => closeMenu()}>
            <ExitIcon iconColor="#fff" />
          </button>
        </div>

        {/* Navigation Content */}
        <div className="flex flex-col justify-start flex-1 p-4">
          {/* User Dashboard */}
          <div className="py-4 nav-text !text-black font-semibold">
            User Dashboard
          </div>

          {isAuthenticated ? (
            <UserMenuList
              setIsMobileMenuOpen={setIsMobileMenuOpen}
              bizData={bizInfo!}
              onDeleteBusiness={() => setDeleteDialogOpen(true)}
            />
          ) : (
            <div className="mt-2">
              <UserHeader setUserDropOpen={setUserDropOpen} />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-auto p-6 border-t border-gray-200">
          {shouldShowAddBiz && (
            <button
              onClick={handleAddBiz}
              className="btn-border-remove w-full py-3 px-3 nav-text !text-white text-[13px] rounded-lg flex items-center justify-center transition shadow-md btn-shimmer btn-primary-fill"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Biz
            </button>
          )}
        </div>
      </div>

      <DeleteBusinessDialog
        open={deleteDialogOpen}
        slugName={bizInfo?.slug ?? ""}
        bizName={bizInfo?.name ?? bizInfo?.ogTitle}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </>
  );
};

export default WelcomeGuest;
