// useOnlineRetryTracker.ts
"use client";

import { useEffect } from "react";
import { sendUserAction } from "./sendUserAction";

export const useOnlineRetryTracker = (bizId: number) => {
  useEffect(() => {
    if(bizId === null && bizId === undefined) return;

    const handleOnline = () => {
      sendUserAction(bizId);
    };

    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [bizId]);
};
