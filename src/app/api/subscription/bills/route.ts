import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer } from "@/lib/auth/server-only";

// Uses the user's own token: the API decides whether they may see this business's bills
export async function GET(request: NextRequest) {
  const bizId = request.nextUrl.searchParams.get("bizId") ?? "";

  if (!/^\d+$/.test(bizId)) {
    return NextResponse.json({ error: "Invalid bizId" }, { status: 400 });
  }

  const accessToken = await getAccessTokenServer();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(
    `${AppLinks.baseApiUrl}/api/biz/subscription/bills?bizId=${bizId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("Fetch subscription bills failed:", res.status, errorData);
    return NextResponse.json(
      { error: errorData.message || "Failed to fetch bills" },
      { status: res.status },
    );
  }

  const data = await res.json();
  return NextResponse.json({ data });
}
