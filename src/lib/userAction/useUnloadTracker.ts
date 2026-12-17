// useUnloadTracker.ts
"use client";

import { useEffect } from "react";
import { sendUserAction } from "./sendUserAction";

export const useUnloadTracker = (bizId: number) => {
  useEffect(() => {
    if(bizId === null && bizId === undefined) return;

    const handleUnload = () => {
      sendUserAction(bizId);
    };

    window.addEventListener("pagehide", handleUnload);
    // window.addEventListener("beforeunload", handleUnload);

    return () => {
      window.removeEventListener("pagehide", handleUnload);
      // window.removeEventListener("beforeunload", handleUnload);
    };
  }, [bizId]);
};