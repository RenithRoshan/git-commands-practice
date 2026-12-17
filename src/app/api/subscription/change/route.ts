import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer } from "@/lib/auth/server-only";
import { StarterPlanResponse } from "@/types/e-NACHStarterPlan";

// Starts a new bank mandate for a live subscription, for another plan if a code is given.
// Answers in the same shape as /api/e-nach/init, so the same bank form can be used.
export async function POST(request: NextRequest) {
  const { bizId, subscId, code } = await request.json();

  if (!(bizId > 0) || !(subscId > 0)) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const accessToken = await getAccessTokenServer();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(`${AppLinks.baseApiUrl}/api/biz/subscription/change`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ bizId, subscId, code: code || null }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("Change subscription failed:", res.status, errorData);
    return NextResponse.json(
      { error: errorData.message || "Failed to start the change" },
      { status: res.status },
    );
  }

  const data: StarterPlanResponse["data"] = await res.json();

  return NextResponse.json({ success: true, data });
}
