// useIdleTracker.ts
"use client";

import { useEffect } from "react";
import { sendUserAction } from "./sendUserAction";

export const useIdleTracker = (bizId: number) => {
  useEffect(() => {
    if(bizId === null && bizId === undefined) return;
    
    let timeout: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        sendUserAction(bizId);
      }, 120000);
    };

    const events = ["mousemove", "keydown", "scroll", "click"];

    events.forEach((event) =>
      window.addEventListener(event, resetTimer)
    );

    resetTimer();

    return () => {
      clearTimeout(timeout);
      events.forEach((event) =>
        window.removeEventListener(event, resetTimer)
      );
    };
  }, [bizId]);
};