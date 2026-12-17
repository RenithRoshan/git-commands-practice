import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer } from "@/lib/auth/server-only";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const bizId = params.get("bizId") ?? "";
  const subscId = params.get("subscId") ?? "";
  const code = params.get("code") ?? "";

  // Digits and a plan code only, so nothing else can be added to the API address
  if (!/^\d+$/.test(bizId) || !/^\d+$/.test(subscId) || !/^[A-Za-z0-9_-]+$/.test(code)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const accessToken = await getAccessTokenServer();
  if (!accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(
    `${AppLinks.baseApiUrl}/api/biz/subscription/change-quote?bizId=${bizId}&subscId=${subscId}&code=${code}`,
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
      { error: errorData.message || "Failed to work out the cost" },
      { status: res.status },
    );
  }

  return NextResponse.json({ data: await res.json() });
}
