import { NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer } from "@/lib/auth/server-only";

export const runtime = "nodejs";
const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function POST(request: Request) {
  try {
    const accessToken = await getAccessTokenServer();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log("Route Analytics ===>", JSON.stringify(body));

    const headers: Record<string, string> = {
      Authorization: secret!,
      "Content-Type": "application/json",
    };

    if (accessToken != null) {
      headers["Token"] = accessToken;
    }

    const response = await fetch(`${AppLinks.baseApiUrl}/web/v2/profile-analytics`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Analytics API error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "Upstream API error", details: errorText }),
        {
          status: response.status,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    return response;
  } catch (error) {
    console.error("Analytics POST failed:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
