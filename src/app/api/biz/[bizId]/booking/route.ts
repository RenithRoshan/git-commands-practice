import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { ApptSlotsQueryDto } from "@/types/ApptSlotsDto";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";

const API_SECRET = process.env.NEXT_PUBLIC_SECRET!;

const handler = async (session: AuthSession | null, req: NextRequest) => {
  try {
    const body = (await req.json()) as ApptSlotsQueryDto;

    if (!body.bizId || !body.dateTime) {
      return NextResponse.json(
        {
          code: "validation_error",
          message: "Missing required fields: bizId and dateTime",
          severity: "E",
          params: []
        },
        { status: 400 }
      );
    }

    const url = `${AppLinks.baseApiUrl}/web/v2/booking`;
    console.log(`POST → ${url}`, body);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: API_SECRET,
    };

    if (session?.accessToken) {
      headers["Token"] = session.accessToken;
      console.log("Using authenticated user token");
    } else {
      console.log("Using public API secret only");
    }

    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      credentials: "include",
      cache: "no-store",
    });

    const text = await res.text();
    let data;
    
    try {
      data = JSON.parse(text);

      console.log("Booking API response data:", JSON.stringify(data));
    } catch {
      return NextResponse.json(
        {
          code: "invalid_response",
          message: "Invalid response from booking service",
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
    console.error("Booking API error:", error);
    return NextResponse.json(
      {
        code: "network_error",
        message: "Failed to connect to booking service",
        severity: "E",
        params: [],
      },
      { status: 503 }
    );
  }
};

export const POST = withAuth(handler);
