"use client";

import { useEffect } from "react";
import { sendUserAction } from "./sendUserAction";
import { usePathname } from "next/navigation";

const useNavigationTracker = ({ bizId }: { bizId: number }) => {
  const pathname = usePathname();

  useEffect(() => {
    // cleanup runs when pathname changes → means route change
    return () => {
      console.log(
        "sendUserActionsToServer triggered from useNavigationTracker (route change)",
      );
      sendUserAction(bizId);
    };
  }, [pathname, bizId]);
};

export default useNavigationTracker;
