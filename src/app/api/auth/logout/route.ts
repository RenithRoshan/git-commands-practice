import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import AppLinks from "@/lib/config/AppLinks";
import { accessTokenCookieName, deleteOptions, deviceIdCookieName, expiresInCookieName, refreshTokenCookieName, userSessionCookieName } from "@/lib/auth/cookie-options";

export async function POST() {
  const cookieStore = await cookies();
  const access_token = cookieStore.get(accessTokenCookieName)?.value;
  const deviceId = cookieStore.get(deviceIdCookieName)?.value || "web-unknown";

  if (access_token) {
    try {
      await fetch(
        `${AppLinks.baseApiUrl}/api/auth/logout/?all=false&userDeviceId=${deviceId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${access_token}`,
          },
        }
      );
      console.info("Backend logout successful");
    } catch (err) {
      console.warn("Backend logout failed (non-critical):", err);
    }
  }

  const response = NextResponse.json({ success: true });


  response.cookies.delete({ name: accessTokenCookieName, ...deleteOptions });
  response.cookies.delete({ name: refreshTokenCookieName, ...deleteOptions });
  response.cookies.delete({ name: userSessionCookieName, ...deleteOptions });
  response.cookies.delete({ name: expiresInCookieName, ...deleteOptions });
  response.cookies.delete({ name: deviceIdCookieName, ...deleteOptions });


  return response;
}