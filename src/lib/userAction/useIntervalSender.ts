// useIntervalSender.ts
"use client";

import { useEffect } from "react";
import { sendUserAction } from "./sendUserAction";

export const useIntervalSender = (bizId: number) => {
  useEffect(() => {
    if(bizId === null && bizId === undefined) return;

    const interval = setInterval(() => {
      sendUserAction(bizId);
    }, 60000); 

    return () => clearInterval(interval);
  }, [bizId]);
};