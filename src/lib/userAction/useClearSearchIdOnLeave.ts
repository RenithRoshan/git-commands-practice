// useClearSearchIdOnLeave.ts
"use client";

import { useEffect } from "react";
import { clearSearchId } from "@/lib/utils/utils";

export type ClearSearchIdMode = false | "on-unload" | "on-enter";

// Clears the "which search this visit came from" marker once it's stale.
// searchId is meant to identify a whole search *session* — it must
// survive a user bouncing back and forth between the results list and any
// number of business detail pages reached from it (browser back included),
// not just a single page visit. So neither the results list nor a
// business profile page clear it on leaving; only two things do:
//
// - "on-unload" (search results / filtered listing pages): clear when the
//   tab actually closes. Never on in-app navigation — navigating away
//   from a results list is almost always a click into a business, which
//   needs the searchId to survive into that page.
// - "on-enter" (pages outside the search → business funnel, e.g. home):
//   clear as soon as the page mounts, since arriving here means whatever
//   search session was active is over and shouldn't tag unrelated actions
//   (e.g. clicking an offer on the home page) with a stale searchId.
//
// A genuinely new search naturally overwrites searchId with a fresh value
// when it's actually a different query (see useSearchLogic's
// storeSearchId call) — that's not handled here.
export const useClearSearchIdOnLeave = (mode: ClearSearchIdMode) => {
  useEffect(() => {
    if (!mode) return;

    if (mode === "on-enter") {
      clearSearchId();
      return;
    }

    window.addEventListener("pagehide", clearSearchId);

    return () => {
      window.removeEventListener("pagehide", clearSearchId);
    };
  }, [mode]);
};
