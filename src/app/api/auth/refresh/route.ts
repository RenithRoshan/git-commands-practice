import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { devLog } from "@/lib/utils/helpers";
import { accessTokenCookieName, COOKIE_OPTIONS, expiresInCookieName, refreshTokenCookieName, userSessionCookieName } from "@/lib/auth/cookie-options";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  devLog("Refresh endpoint called");

  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll().map(c => c.name);
  const refreshToken = cookieStore.get(refreshTokenCookieName)?.value;

  // const backendResponse = await fetch(`${AppLinks.baseApiUrl}/auth/token/refresh?refreshToken=${refreshToken}&profileLogin=true`, {
  //   method: "POST",
  //   headers: {
  //     "Content-Type": "application/json",
  //   },
  //   credentials: "include",
  //   cache: "no-store",
  // });

  
    const { getDeviceInfo } = await import("@/lib/utils/userDeviceInfo");
  const userAgent = request.headers.get("user-agent") || "";
  const device = getDeviceInfo(userAgent);

  const backendResponse = await fetch(`${AppLinks.baseApiUrl}/auth/biz-profile/token/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Refresh-Token" : refreshToken || "",
    },
    body: JSON.stringify({
      model: device.model,
      osName: device.osName,
      osVersion: device.osVersion,
      appVersion: device.appVersion,
      appBuild: device.appBuild,
      deviceType: device.deviceType,

    }),
    credentials: "include",
    cache: "no-store",
  });
  

  if (!backendResponse.ok) {
    const errorData = await backendResponse.json().catch(() => ({}));
    console.log("Backend refresh failed:", errorData);
    devLog(" Refresh failed → logging out");

    const response = NextResponse.json(
      { error: "Session expired" },
      { status: 401 }
    );
    response.cookies.delete(accessTokenCookieName);
    response.cookies.delete(refreshTokenCookieName);
    response.cookies.delete(userSessionCookieName);
    response.cookies.delete(expiresInCookieName);    
    return response;
  }

  const data = await backendResponse.json();
  devLog(" Refresh success → new tokens received");

  const response = NextResponse.json({ message: "Token refreshed", accessToken: data.access_token, expiresIn: data.expires_in });

  response.cookies.delete(accessTokenCookieName);
  response.cookies.delete(refreshTokenCookieName);  
  response.cookies.delete(expiresInCookieName);



  response.cookies.set(accessTokenCookieName, data.access_token, COOKIE_OPTIONS);

  if (data.refresh_token) {
    response.cookies.set(refreshTokenCookieName, data.refresh_token, COOKIE_OPTIONS);
  }
  if (data.expires_in) {
    response.cookies.set(expiresInCookieName, data.expires_in, COOKIE_OPTIONS);
    devLog(" New expiry saved:", data.expires_in);

  }

  return response;
}