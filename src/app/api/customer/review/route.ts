import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";
import {
  COOKIE_OPTIONS,
  tempAccessTokenCookieName,
} from "@/lib/auth/cookie-options";

export const runtime = "nodejs";
const secret = process.env.NEXT_PUBLIC_SECRET!;

const handler = async (session: AuthSession | null, req: NextRequest) => {
  try {
    const currentToken = session?.accessToken;

    const body = await req.json();

    if (!body.bizId) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 },
      );
    }

    if (typeof body.rating !== "number" || body.rating < 0 || body.rating > 5) {
      return NextResponse.json(
        { success: false, error: "Invalid rating value" },
        { status: 400 },
      );
    }

    if (!Array.isArray(body.reviewBD) || body.reviewBD.length === 0) {
      return NextResponse.json(
        { success: false, error: "reviewBD must be a non-empty array" },
        { status: 400 },
      );
    }

    const backendUrl = `${AppLinks.baseApiUrl}/web/v2/review`;

    console.log("Submitting review to backend:", backendUrl, body);

    const backendRes = await fetch(backendUrl, {
      method: "POST",
      headers:
        currentToken != null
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
      credentials: "include",
      cache: "no-store",
    });

    const res = await backendRes.json();

    console.log("backendRes", res);

    console.log("responseData");

    if (!backendRes.ok) {
      console.error("Backend review failed:", backendRes.status, res);
      return NextResponse.json(
        { success: false, error: res.message || "Review submission failed" },
        { status: backendRes.status },
      );
    }

    if (res.accessToken || res) {
      const response = NextResponse.json({
        success: true,
        message: "Review submitted successfully",
        review: res,
      });

      console.log("Review submission successful, response:", res);

      if (res.accessToken)
        response.cookies.set(
          tempAccessTokenCookieName,
          res.accessToken,
          COOKIE_OPTIONS,
        );
      return response;
    }

    return NextResponse.json(
      { success: false, error: "Unexpected response from backend" },
      { status: 500 },
    );
  } catch (error: any) {
    console.error("Review API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
};

export const POST = withAuth(handler);
