import { NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getSessionServer } from "@/lib/auth/server-only";
import { SendEnquiry } from "@/types/EnquiryDto";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function POST(request: Request) {
  const body = (await request.json()) as SendEnquiry;

  if (!body) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  const session = await getSessionServer();
  const currentToken = session?.accessToken;

  const res = await fetch(`${AppLinks.baseApiUrl}/web/v2/enquiry`, {
    method: "POST",
    headers: currentToken != null
      ? {
        Authorization: secret!,
        Token: currentToken,
        "Content-Type": "application/json",
      }
      : {
        Authorization: secret!,
        "Content-Type": "application/json",
      },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  return res.ok
    ? NextResponse.json(data)
    : NextResponse.json({ error: "Enquiry failed", details: data }, { status: res.status });
};
