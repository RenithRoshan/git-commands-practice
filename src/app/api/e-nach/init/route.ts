import { cookies } from "next/headers";
import AppLinks from "@/lib/config/AppLinks";
import { NextResponse } from "next/server";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";
import { StarterPlanResponse } from "@/types/e-NACHStarterPlan";

export const POST = withAuth(async (session: AuthSession, request: Request) => {
  const body = await request.json();

  const { bizId, code } = body;

  if (!bizId || !code) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  const res = await fetch(`${AppLinks.baseApiUrl}/api/biz/e-nach/init`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("init e-nach failed:", res.status, errorData);
    return NextResponse.json(
      { error: errorData.message || "Failed to init e-nach" },
      { status: res.status },
    );
  }

  const data: StarterPlanResponse = await res.json();

  return NextResponse.json({
    success: true,
    data: data,
  });
});
