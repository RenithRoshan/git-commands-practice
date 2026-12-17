import { cookies } from "next/headers";
import AppLinks from "@/lib/config/AppLinks";
import { NextRequest, NextResponse } from "next/server";
import { StarterPlanResponse } from "@/types/e-NACHStarterPlan";

export async function POST(request: NextRequest) {
  const body = await request.json();

  const encoded = encodeURIComponent(JSON.stringify(body));

  const formBody = new URLSearchParams();
  formBody.append("MandateResponse", encoded);

  const res = await fetch(`${AppLinks.baseApiUrl}/web/enach/response`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formBody.toString(),
    redirect: "manual", // important
  });

  // get redirect URL from Spring response
  const redirectUrl = res.headers.get("location");

  return NextResponse.json({
    redirectUrl,
  })
}