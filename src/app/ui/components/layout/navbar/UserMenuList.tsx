import { useAuth } from "@/context/AuthContext";
import { useSnackbar } from "@/context/SnackbarContext";
import { AppTestUserUtils } from "@/enums/AppTestUser";
import { LoginMode } from "@/enums/LoginMode";
import { PlanCode } from "@/enums/SubscribePlanCode";
import { BizInfo } from "@/types/BizInfo";
import {
  Analytics,
  AnalyticsOutlined,
  Favorite,
  Subscriptions,
} from "@mui/icons-material";
import {
  BarChart2,
  IndianRupee,
  ListCheck,
  ShieldCheck,
  Trash2,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AiOutlineLogout, AiOutlineUser } from "react-icons/ai";

export function UserMenuList({
  bizData,
  setIsMobileMenuOpen,
  setUserDropOpen,
  onDeleteBusiness,
}: {
  bizData?: BizInfo;
  setIsMobileMenuOpen?: any;
  setUserDropOpen?: any;
  onDeleteBusiness?: () => void;
}) {
  const { user, openProfile, logout, loginMode } = useAuth();
  const router = useRouter();
  const { setSnackbar } = useSnackbar();

  const closeDrawer = () => {
    setUserDropOpen?.(false);
    setIsMobileMenuOpen?.(false);
  };

  const onClickBookings = () => {
    closeDrawer();
    router.push("/my-bookings");
  };

  const onClickMySubscriptions = () => {
    if (!bizData?.bizHash) {
      setSnackbar({
        open: true,
        message: "Please Publish your Business to enable this feature!",
        severity: "warning",
      });
      return;
    }
    closeDrawer();
    const path = `/my-subscriptions?bizHash=${bizData?.bizHash ?? ""}`;
    router.push(path);
  };

  const onClickAnalytics = () => {
    if (!bizData?.slug) {
      console.error("No business data or slug available");
      return;
    }

    closeDrawer();
    router.push(`/${bizData.slug}/analytics`);
  };
  
  const onClickPlatformAnalytics = () => {
    closeDrawer();
      router.push("/analytics");
  };

  const onClickCollection = () => {
    closeDrawer();
    const path = `/collection`;
    router.push(path);
  };

  const onClickProfile = () => {
    closeDrawer();
    openProfile();
  };

  const onClickLogout = () => {
    closeDrawer();
    logout();
  };

  const onClickFavourites = () => {
    closeDrawer();
    router.push("/my-favourites");
  };

  const onClickStarterCh = () => {
    closeDrawer();
    router.push("/starter-ch");
  };

  const onClickStarterPlan = () => {
    if (!bizData?.bizId) {
      console.error("business id is Missing");
      return;
    }
    closeDrawer();
    const path = `/starter-plan?bizId=${bizData?.bizId}&code=${PlanCode.SBV}`;
    router.push(path);
  };

  const onClickDeleteBusiness = () => {
    closeDrawer();
    onDeleteBusiness?.();
  };

  const showHostItems =
    loginMode === LoginMode.STAFF &&
    bizData &&
    AppTestUserUtils.isAlphaOrBeta(user.appTestUser);

  const showAdminItems =
    loginMode === LoginMode.STAFF &&
    !bizData &&
    AppTestUserUtils.isAlphaOrBeta(user.appTestUser);

  const USER_ITEMS = [
    {
      name: "My Profile",
      onClick: onClickProfile,
      icon: AiOutlineUser,
    },
    {
      name: "My Booking",
      onClick: onClickBookings,
      icon: ListCheck,
    },
    {
      name: "My Favourites",
      onClick: onClickFavourites,
      icon: Favorite,
    },
    { type: "divider" as const },

    ...(showHostItems
      ? [
          {
            name: "Analytics",
            onClick: onClickAnalytics,
            icon: AnalyticsOutlined,
          },
          {
            name: "My Subscriptions",
            onClick: onClickMySubscriptions,
            icon: Subscriptions,
          },
          {
            name: "Starter Plan",
            onClick: onClickStarterPlan,
            icon: ShieldCheck,
          },
          {
            name: "Starter Ch",
            onClick: onClickStarterCh,
            icon: IndianRupee,
          },
          {
            name: "Delete Business",
            onClick: onClickDeleteBusiness,
            icon: Trash2,
            customClass: "hover:text-red-500 text-red-500",
          },
          { type: "divider" as const },
        ]
      : []),

    ...(showAdminItems
      ? [
          {
            name: "Analytics",
            onClick: onClickPlatformAnalytics,
            icon: Analytics,
          },
          { type: "divider" as const },
          {
            name: "Collection",
            onClick: onClickCollection,
            icon: Wallet,
          },
          {
            name: "Subscription Reports",
            onClick: () => { closeDrawer(); router.push("/subscription-reports"); },
            icon: BarChart2,
          },
        ]
      : []),

    {
      name: "Logout",
      customClass: "hover:text-red-500",
      onClick: onClickLogout,
      icon: AiOutlineLogout,
    },
  ];

  return (
    <ul className="space-y-2">
      {USER_ITEMS.map((item: any, index: number) => {
        if (item.type === "divider") {
          return (
            <li key={`divider-${index}`}>
              <hr className="my-2 border-gray-200" />
            </li>
          );
        }

        return (
          <li
            key={item.name}
            onClick={item.onClick}
            className={`flex items-center py-2 nav-text cursor-pointer transition-colors ${
              item.customClass ?? "hover:text-primary"
            }`}
          >
            <item.icon className="w-6 h-6 mr-2" />
            {item.name}
          </li>
        );
      })}
    </ul>
  );
}
