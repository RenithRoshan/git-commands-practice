import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getSessionServer } from "@/lib/auth/server-only";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function GET(_request: NextRequest) {
  const session = await getSessionServer();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(
    `${AppLinks.baseApiUrl}/web/v2/admin/subscriptions/dashboard`,
    {
      method: "GET",
      headers: {
        Authorization: secret,
        Token: session.accessToken,
        "Content-Type": "application/json",
      },
    }
  );

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    return NextResponse.json(
      { error: errorData.message || "Failed to fetch dashboard" },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json({ data });
}
