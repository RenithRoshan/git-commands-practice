'use client';

import { Drawer, styled } from "@mui/material";
import { BizInfo } from "@/types/BizInfo";
import React from "react";
import { BusinessNavBarContactUsIcon } from "./BusinessNavBarContactUsIcon";
import { ShareBy } from "@/types/ShareBy";
import { UserActionCode } from "@/types/UserAction";
import AppColor from "@/lib/config/AppColors";
import { storeUserAction } from "@/lib/utils/utils";
import { useAuth } from "@/context/AuthContext"; 
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";

const DrawerView = ({
  isOpen,
  callback,
  bizData,
  headerChildren,
  contentChildren,
}: {
  isOpen: boolean;
  bizData: BizInfo;
  headerChildren: React.ReactNode;
  contentChildren: React.ReactNode;
  callback: (close: boolean) => void;
}) => {
      const isMobile = useMediaQuery(breakpoints.mobile);
  
  const { user, isAuthenticated, openLogin } = useAuth(); 

  const DrawerHeader = styled("div")(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
    justifyContent: "flex-start",
    backgroundColor: bizData?.business.profile.colorScheme.primary,
  }));

  // Close drawer when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const drawer = document.querySelector(".MuiDrawer-paper");
      if (drawer && !drawer.contains(event.target as Node)) {
        callback(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, callback]);

  const onSocialIconClick = (v) => {
    if(v != ShareBy.SHARE)callback(false);
    if (isAuthenticated) {
      // Logged in → allow all actions
      if (v === ShareBy.WHATSAPP) {
        storeUserAction(bizData.bizId, UserActionCode.WHATSAPP_CC);
        const message = "Hi, Found your business on QTick Biz. Would like to know more about you. Thanks";
        const phone = bizData?.business?.telephone ?? "";
        if (isMobile) {
          window.location.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
        } else {
          window.open(`https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`, "_blank");
        }
      }
      if (v === ShareBy.CALL) {
        storeUserAction(bizData.bizId, UserActionCode.CALL_CC);
        window.open(`tel:${bizData?.business?.telephone ?? ""}`);
      }
      if (v === ShareBy.SHARE) {
        storeUserAction(bizData.bizId, UserActionCode.SHARE_CC);
      }
    } else {
      if (v === ShareBy.SHARE) {
        storeUserAction(bizData.bizId, UserActionCode.SHARE_CC);
      } else {
        openLogin(); 
      }
    }
  };

  return (
    <Drawer
      PaperProps={{
        sx: {
          width: { xs: 250, sm: 300 },
        },
      }}
      anchor="right"
      open={isOpen}
      onClose={() => callback(false)}
      hideBackdrop={true}
    >
      <DrawerHeader style={{ backgroundColor: AppColor.primary }}>
        <div
          onClick={() => callback(false)}
          className="w-screen"
          style={{ color: AppColor.white }}
        >
          {headerChildren}
        </div>
      </DrawerHeader>

      {contentChildren}

      {bizData && (
        <div className="flex flex-col justify-center items-center w-full pb-4">
          <p
            className="text-center w-full font-semibold text-base mb-4 py-2"
            style={{
              backgroundColor: AppColor.primaryLighter,
              color: AppColor.white,
            }}
          >
            Share Via
          </p>
          <div className="flex justify-evenly w-full">
            <BusinessNavBarContactUsIcon
              bizData={bizData}
              onSocialIconClick={onSocialIconClick}
            />
          </div>
        </div>
      )}
    </Drawer>
  );
};

export default DrawerView;