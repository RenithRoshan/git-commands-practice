
import { COOKIE_OPTIONS, deviceIdCookieName, tempAccessTokenCookieName } from "@/lib/auth/cookie-options";
import AppLinks from "@/lib/config/AppLinks";
import { getFullPhLengthByAlpha2 } from "@/lib/data/countries";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { phone, agree = 1, countryCode = "IN" } = await request.json();

    if (!phone) {
      return NextResponse.json({ error: "Phone number required" }, { status: 400 });
    }

    const finalPhone = phone.toString().replace(/[^0-9]/g, "");
    const expectedLength = getFullPhLengthByAlpha2(countryCode);

    if (finalPhone.length !== expectedLength) {
      return NextResponse.json(
        { error: `Invalid mobile number` },
        { status: 400 }
      );
    }

    const { getDeviceInfo } = await import("@/lib/utils/userDeviceInfo");
    const userAgent = request.headers.get("user-agent") || "";
    const device = getDeviceInfo(userAgent);

    const res = await fetch(`${AppLinks.baseApiUrl}/auth/biz-profile/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: finalPhone,
        countryCode,
        agreeTAndC: agree,
        device,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: err.message || "Failed to send OTP" },
        { status: res.status }
      );
    }

    const data = await res.json();
    console.log("OTP sent successfully to backend:", data);

    const response = NextResponse.json({
      success: true,
      message: "OTP sent successfully",      
      verified: data.firstTimeUser === 0 ? 1 : 0,
    });

    response.cookies.set(tempAccessTokenCookieName, data.access_token, COOKIE_OPTIONS);
   
    response.cookies.set(deviceIdCookieName, device.deviceId, COOKIE_OPTIONS);
    return response;
  } catch (error: any) {
    console.error("OTP Request Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}