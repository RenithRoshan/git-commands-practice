// useVisibilityTracker.ts
"use client";

import { useEffect } from "react";
import { sendUserAction } from "./sendUserAction";

export const useVisibilityTracker = (bizId: number) => {
  useEffect(() => {
    if(bizId === null && bizId === undefined) return;

    let startTime = Date.now();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        if (timeSpent > 10) {
          sendUserAction(bizId);
        }
      } else {
        startTime = Date.now();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [bizId]);
};