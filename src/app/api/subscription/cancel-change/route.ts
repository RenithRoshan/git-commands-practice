import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer } from "@/lib/auth/server-only";

// Uses the user's own token: the API decides whether they may manage this business
export async function POST(request: NextRequest) {
  const { bizId, subscId } = await request.json();

  if (!(bizId > 0) || !(subscId > 0)) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const accessToken = await getAccessTokenServer();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(`${AppLinks.baseApiUrl}/api/biz/subscription/cancel-change`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ bizId, subscId }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("Cancel plan change failed:", res.status, errorData);
    return NextResponse.json(
      { error: errorData.message || "Failed to cancel the plan change" },
      { status: res.status },
    );
  }

  return NextResponse.json({ data: await res.json() });
}
