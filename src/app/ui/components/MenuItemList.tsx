import { BizInfo } from "@/types/BizInfo";
import {
  HandCoins,
  House,
  Images,
  MessageCircleQuestionMark,
  Scissors,
  Star,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { UserHeader } from "./layout/navbar/UserHeader";
import { UserMenuList } from "./layout/navbar/UserMenuList";
import { useAuth } from "@/context/AuthContext";

interface MenuItemListProps {
  classNameUL: string;
  closeDrawer?: () => void;
  bizData: BizInfo;
  isSticky: boolean;
  isDrawerOpen?: boolean;
}

export const MenuItemList = ({
  classNameUL,
  closeDrawer,
  bizData,
  isSticky,
  isDrawerOpen = false,
}: MenuItemListProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  const startY = useRef<number | null>(null);
  const endY = useRef<number | null>(null);
  const isDragging = useRef(false);
  const listRef = useRef<HTMLUListElement>(null);

  const isOnSubPage =
    pathname.includes("/reviews") ||
    pathname.includes("/reels") ||
    pathname.includes("/images") ||
    pathname.includes("/cart") ||
    pathname.includes("/analytics") ||
    pathname.includes("/enquiry") ||
    pathname.includes("/services");

  useEffect(() => {
    const scrollTarget = sessionStorage.getItem("scrollToSection");

    if (scrollTarget && !isOnSubPage) {
      setTimeout(() => {
        const element = document.getElementById(scrollTarget);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        sessionStorage.removeItem("scrollToSection");
      }, 150);
    }
  }, [pathname, isOnSubPage]);

  // Swipe down to close drawer
  useEffect(() => {
    if (!isDrawerOpen) return;

    const onTouchStart = (e: TouchEvent) => {
      startY.current = e.touches[0].clientY;
      isDragging.current = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging.current || !listRef.current) return;
      // Only track movement if at the top of the list
      if (listRef.current.scrollTop === 0) {
        endY.current = e.touches[0].clientY;
      }
    };

    const onTouchEnd = () => {
      if (startY.current === null || endY.current === null) {
        isDragging.current = false;
        return;
      }

      const diffY = (endY.current as number) - (startY.current as number);

      // 👇 Swipe down to close (minimum 80px)
      if (isDrawerOpen && listRef.current?.scrollTop === 0 && diffY > 80) {
        closeDrawer?.();
      }

      startY.current = null;
      endY.current = null;
      isDragging.current = false;
    };

    if (listRef.current) {
      listRef.current.addEventListener("touchstart", onTouchStart, false);
      listRef.current.addEventListener("touchmove", onTouchMove, false);
      listRef.current.addEventListener("touchend", onTouchEnd, false);
    }

    return () => {
      if (listRef.current) {
        listRef.current.removeEventListener("touchstart", onTouchStart);
        listRef.current.removeEventListener("touchmove", onTouchMove);
        listRef.current.removeEventListener("touchend", onTouchEnd);
      }
    };
  }, [isDrawerOpen, closeDrawer]);

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    itemId: string,
  ) => {
    // If on sub-page and clicking other items, go back and scroll to section
    if (isOnSubPage) {
      e.preventDefault();
      sessionStorage.setItem("scrollToSection", itemId);
      router.push(`/${bizData.slug}`);
      closeDrawer?.();
      return;
    }

    // Normal navigation - close drawer
    closeDrawer?.();
  };

  const menuItems = [
    {
      id: "hero",
      label: "Home",
      icon: <House className="w-4 h-4" aria-hidden="true" />,
      visibility: bizData.banner.images.length > 0,
    },
    {
      id: "offers",
      label: "Offers",
      icon: <HandCoins className="w-4 h-4" aria-hidden="true" />,
      visibility: bizData.offers.length > 0,
    },
    {
      id: "services",
      label: "Services",
      icon: <Scissors className="w-4 h-4" aria-hidden="true" />,
      visibility: bizData.itemGroups.length > 0,
    },
    {
      id: "gallery",
      label: "Gallery",
      icon: <Images className="w-4 h-4" aria-hidden="true" />,
      visibility:
        bizData.gallery.images.length > 0 || bizData.gallery.reels.length > 0,
    },
    {
      id: "reviews",
      label: "Reviews",
      icon: <Star className="w-4 h-4" aria-hidden="true" />,
      visibility: bizData.reviews.length > 0,
    },
    {
      id: "faqs",
      label: "FAQS",
      icon: (
        <MessageCircleQuestionMark className="w-4 h-4" aria-hidden="true" />
      ),
      visibility: bizData.qna.length > 0,
    },
  ];

  const visibleItems = menuItems.filter((item) => item.visibility);

  return (
    <ul ref={listRef} className={classNameUL}>
      {/* Menu Items */}
      {visibleItems.map((item) => {
        const hoverColor = bizData.business.profile.colorScheme.primary;
        const textColor = bizData.business.profile.colorScheme.onPrimaryBg;
        const textHoverColor = bizData.business.profile.colorScheme.onPrimary;

        return (
          <li
            key={item.id}
            className="group p-2 rounded-md transition-colors duration-300 cursor-pointer hover:bg-[var(--hover-color)]"
            style={{ "--hover-color": hoverColor } as React.CSSProperties}
          >
            <a
              href={`#${item.id}`}
              onClick={(e) => handleClick(e, item.id)}
              className={`biz-menu-item-list group-hover:no-underline ${
                isSticky
                  ? ""
                  : "flex flex-col sm:flex-row text-[12px] sm:text-sm"
              }`}
              aria-label={item.label}
            >
              <span
                className="text-[var(--text-color)] group-hover:text-[var(--hover-text)]"
                style={
                  {
                    "--text-color": textColor,
                    "--hover-text": textHoverColor,
                  } as React.CSSProperties
                }
              >
                {item.icon}
              </span>
              <span
                className="text-[var(--text-color)] group-hover:text-[var(--hover-text)]"
                style={
                  {
                    "--text-color": textColor,
                    "--hover-text": textHoverColor,
                  } as React.CSSProperties
                }
              >
                {item.label}
              </span>
            </a>
          </li>
        );
      })}

      {/* User Dashboard - Wrapped in <li> */}
      <li className={`${isSticky ? "block md:hidden" : "hidden"}`}>
        <div className="py-4 nav-text !text-black font-semibold">
          User Dashboard
        </div>
        <div className="px-2" onClick={closeDrawer}>
          {isAuthenticated ? (
            <UserMenuList bizData={bizData} />
          ) : (
            <div className="mt-2">
              <UserHeader setUserDropOpen={setOpen} />
            </div>
          )}
        </div>
      </li>
    </ul>
  );
};
