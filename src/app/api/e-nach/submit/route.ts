import { cookies } from "next/headers";
import AppLinks from "@/lib/config/AppLinks";
import { NextResponse } from "next/server";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";

export const POST = withAuth(async (session: AuthSession, request: Request) => {
  const body = await request.json();

  const { reqId, bankName, ifsc, accountNumber } = body;

  if (!reqId || !ifsc || !accountNumber) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  const res = await fetch(`${AppLinks.baseApiUrl}/api/biz/e-nach/submit`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error("submit e-nach failed:", res.status, errorData);
    return NextResponse.json(
      { error: errorData.message || "Failed to submit e-nach" },
      { status: res.status },
    );
  }

  const data = await res.json();
  console.log("submit e-nach response =>", data);

  return NextResponse.json({
    data: data,
    message: data.status ? "eNACH Submitted Successfully" : "eNACH Submission Failed",
  });
});
