import { accessTokenCookieName, COOKIE_OPTIONS, deleteOptions, expiresInCookieName, refreshTokenCookieName, tempAccessTokenCookieName, userSessionCookieName } from "@/lib/auth/cookie-options";
import AppLinks from "@/lib/config/AppLinks";
import { devLog } from "@/lib/utils/helpers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  console.log("OTP verification started");

  try {

    const { otp } = await request.json();


    if (!otp || !/^\d{6}$/.test(otp.trim())) {
      console.log("Invalid OTP format");
      return NextResponse.json({ error: "Invalid OTP" }, { status: 400 });
    }

    const searchParams = request.nextUrl.searchParams;
    const profileLogin = searchParams.get("profileLogin") === "true" ? true : null;
    const reviewId = searchParams.get("reviewId") || undefined;
    const name = searchParams.get("name") || undefined;

    console.log("Query params:", { profileLogin, reviewId, name });

    const tempToken = request.cookies.get(tempAccessTokenCookieName)?.value;
    console.log("Temp Token:", tempToken);
    if (!tempToken) {
     console.log("temp_auth_token missing");
      return NextResponse.json({ error: "Session expired" }, { status: 401 });
    }

    const backendUrl = new URL(
      `${AppLinks.baseApiUrl}/api/auth/biz-profile/otp/validate/${otp.trim()}`
    );

    if (profileLogin !== null) {
      backendUrl.searchParams.set("profileLogin", profileLogin.toString());
    }
    if (reviewId) {
      backendUrl.searchParams.set("reviewId", reviewId);
    }
    if (name) {
      backendUrl.searchParams.set("name", name);
    }

    console.log("Calling backend: => ", backendUrl.toString());
    const res = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tempToken}`,
      },
    });

    const data = await res.json();
    console.log("Backend OTP response:", JSON.stringify(data));

    if (!res.ok) {
      devLog("OTP rejected by backend:", data.message);
      return NextResponse.json({ error: data.message || "Invalid OTP" }, { status: 400 });
    }

    devLog("OTP VERIFIED! User:", data.suid, data.name, data.phone);

    const userSessionData = {
      suid: data.suid || 0,
      name: data.name || "User",
      phone: data.phone || "",
      email: data.email || "",
      avatarUrl: data.avatarUrl || "",
      firstTimeUser: data.firstTimeUser || 0,
      profilePending: data.profilePending || 0,
      savedAt: Date.now(),
      appTestUser: data.appTestUser || ""
    };

    const response = NextResponse.json({
      success: true,
      user: {
        ...userSessionData,
        bizRoles: data.bizRoles || []
      }
    });

    response.cookies.set(accessTokenCookieName, data.access_token, COOKIE_OPTIONS);

    if (data.refresh_token) {
      response.cookies.set(refreshTokenCookieName, data.refresh_token, COOKIE_OPTIONS);
    }

    response.cookies.set(expiresInCookieName, data.expires_in, COOKIE_OPTIONS);

    response.cookies.set(userSessionCookieName, JSON.stringify(userSessionData), COOKIE_OPTIONS);

    response.cookies.delete({ name: tempAccessTokenCookieName, ...deleteOptions });

    devLog("Login complete — all cookies set with real expires_in");

    return response;
  } catch (error: any) {
    devLog("OTP verify error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}