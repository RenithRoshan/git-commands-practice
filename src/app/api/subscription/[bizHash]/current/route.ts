import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer } from "@/lib/auth/server-only";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ bizHash: string }> },
) {
  const { bizHash } = await params;

  const accessToken = await getAccessTokenServer();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(
    `${AppLinks.baseApiUrl}/api/biz/${encodeURIComponent(bizHash)}/subscription`,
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
    return NextResponse.json(
      { error: errorData.message || "Failed to load your plan" },
      { status: res.status },
    );
  }

  return NextResponse.json({ data: await res.json() });
}
