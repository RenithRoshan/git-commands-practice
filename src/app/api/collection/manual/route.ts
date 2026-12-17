import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getSessionServer } from "@/lib/auth/server-only";

const secret = process.env.NEXT_PUBLIC_SECRET!;

// Calls the API's manual collection endpoint as the logged-in user
async function callManualApi(init: { method: "GET" | "POST"; body?: string }, fallback: string) {
  const session = await getSessionServer();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(`${AppLinks.baseApiUrl}/web/v2/collections/manual`, {
    ...init,
    headers: {
      Authorization: secret,
      Token: session.accessToken,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("Manual collection call failed:", res.status, errorData);
    return NextResponse.json({ error: errorData.message || fallback }, { status: res.status });
  }

  return NextResponse.json({ data: await res.json() });
}

export async function GET() {
  return callManualApi({ method: "GET" }, "Failed to fetch manual bills");
}

export async function POST(request: NextRequest) {
  const { billNo, paidAmount, paidOn, notes } = await request.json();

  if (!billNo || !(paidAmount > 0)) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  return callManualApi(
    { method: "POST", body: JSON.stringify({ billNo, paidAmount, paidOn, notes }) },
    "Failed to record payment",
  );
}
