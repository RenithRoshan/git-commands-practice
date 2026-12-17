import AppLinks from "@/lib/config/AppLinks";
import { getTodayPeriodId } from "../utils/timeUtils";
import { getAnalyticsStorage } from "../utils/helpers";
import { getUserType } from "../utils/authUtils";

// A single promise chain instead of a boolean lock: a call that arrives
// while another send is in flight (e.g. submitting a search right after
// a page-leave flush is still finishing) waits its turn and still runs
// afterward, instead of silently no-op'ing and leaving its data queued
// until some later trigger picks it up.
let sendQueue: Promise<void> = Promise.resolve();

export const sendUserAction = (bizId: number): Promise<void> => {
  if (typeof window === "undefined") return Promise.resolve();

  const run = async () => {
    const stored = getAnalyticsStorage();

    const actionsForBiz = stored.data.filter((item) => item.bizId === bizId);

    if (!actionsForBiz.length) return;

    const userType = getUserType({ bizId });

    const payload = JSON.stringify({
      bizId,
      searchId: localStorage.getItem("searchId") || "",
      periodId: getTodayPeriodId(330),
      actions: actionsForBiz.map((a) => ({
        key: a.key,
        value: a.value,
      })),
      userType: userType,
    });

    console.log("=====sending to server analytics======", payload);

    try {
      let success = false;

      // Detect unload case
      const isUnload =
        document.visibilityState === "hidden" ||
        performance.getEntriesByType("navigation")[0]?.entryType === "navigate";

      if (isUnload && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        success = navigator.sendBeacon("/api/user/actions", blob);
      } else {
        const res = await fetch("/api/user/actions", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
        const data = await res.json();
        success = data.success;
      }

      if (success) {
        stored.data = stored.data.filter((item) => item.bizId !== bizId);
        localStorage.setItem("userActions", JSON.stringify(stored));
        localStorage.setItem("userActionsAndIds", "[]");
      }
    } catch (err) {
      console.warn("Failed to send user action", err);
    }
  };

  sendQueue = sendQueue.then(run, run);
  return sendQueue;
};
