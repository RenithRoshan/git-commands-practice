import { NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";

export async function GET() {

  try {
    const url = `${AppLinks.baseApiUrl}/web/v2/notifications/topics`;
    console.log(`GET → ${url}`);

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const text = await res.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          code: "invalid_response",
          message: "Invalid response from notifications service",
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
    console.error("Notifications topics error:", error);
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
