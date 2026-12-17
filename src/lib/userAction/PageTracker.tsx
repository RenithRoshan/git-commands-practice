"use client";
import useNavigationTracker from "@/lib/userAction/useNavigationTracker";
import { useEffect } from "react";
import { sendUserAction } from "./sendUserAction";
import { useVisibilityTracker } from "./useVisibilityTracker";
import { useIntervalSender } from "./useIntervalSender";
import { useIdleTracker } from "./useIdleTracker";
import { useUnloadTracker } from "./useUnloadTracker";
import { useOnlineRetryTracker } from "./useOnlineRetryTracker";
import {
  useClearSearchIdOnLeave,
  ClearSearchIdMode,
} from "./useClearSearchIdOnLeave";

interface PageTrackerProps {
  bizId: number;
  // "on-unload": clear only on tab close — for search/filtered results
  //   pages, where navigating away is usually a click into a business
  //   that still needs the searchId to survive.
  // "on-enter": clear immediately on mount — for pages outside the
  //   search → business funnel (e.g. home), so a stale searchId can't
  //   tag unrelated actions there.
  // false (default): never touch searchId here. Used on a business
  //   profile page itself, since searchId must survive a user bouncing
  //   back and forth between it and the results list.
  clearSearchIdOnLeave?: ClearSearchIdMode;
}

export default function PageTracker({
  bizId,
  clearSearchIdOnLeave = false,
}: PageTrackerProps) {
  // if (isAnalyticsBlocked({ bizId: bizId })) return null;

  useVisibilityTracker(bizId);
  useIntervalSender(bizId);
  useIdleTracker(bizId);
  useUnloadTracker(bizId);
  useOnlineRetryTracker(bizId);
  useNavigationTracker({ bizId });
  // Must come after useNavigationTracker/useUnloadTracker so their
  // send-on-leave still sees the searchId before this clears it.
  useClearSearchIdOnLeave(clearSearchIdOnLeave);

  return null;
}
