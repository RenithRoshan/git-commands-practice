import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer } from "@/lib/auth/server-only";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function POST(req: NextRequest) {

  try {
    const body = await req.json();

    if (!body.destination || !body.title) {
      return NextResponse.json(
        {
          code: "validation_error",
          message: "Missing required fields: destination and title",
          severity: "E",
          params: [],
        },
        { status: 400 }
      );
    }

    const url = `${AppLinks.baseApiUrl}/web/v2/notifications/send/topic`;
    console.log(`POST → ${url}`, body);

    const accessToken = await getAccessTokenServer();

    if (!accessToken) {
      return NextResponse.json(
        { error: "Unauthorized", reason: "session_expired" },
        { status: 401 }
      );
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: secret,
        Token: accessToken,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const text = await res.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      console.error(`Send to topic — non-JSON response (${res.status}):`, text.slice(0, 500));
      return NextResponse.json(
        {
          code: "invalid_response",
          message: `Backend returned HTTP ${res.status} — non-JSON body`,
          severity: "E",
          params: [],
        },
        { status: 500 }
      );
    }

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error("Send to topic error:", error);
    return NextResponse.json(
      {
        code: "network_error",
        message: "Failed to connect to notifications service",
        severity: "E",
        params: [],
      },
      { status: 503 }
    );
  }
}
