import { accessTokenCookieName, COOKIE_OPTIONS, expiresInCookieName, refreshTokenCookieName, tempAccessTokenCookieName, userSessionCookieName } from "@/lib/auth/cookie-options";
import AppLinks from "@/lib/config/AppLinks";
import { devLog } from "@/lib/utils/helpers";
import { NextRequest, NextResponse } from "next/server";



export async function POST(request: NextRequest) {
  devLog("Booking OTP verification started");

  try {
    const { bookingId, otp, accessToken, name } = await request.json();

    if (!bookingId || !otp || !accessToken) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      return NextResponse.json({ error: "Please enter a valid 6-digit OTP" }, { status: 400 });
    }

    const secret = process.env.NEXT_PUBLIC_SECRET!;
    if (!secret) {
      devLog("NEXT_PUBLIC_SECRET missing in env");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    devLog("Calling backend → verify booking OTP for bookingId:", bookingId);

    const res = await fetch(
      `${AppLinks.baseApiUrl}/web/v2/booking/${bookingId}/verify?otp=${otp}${name ? `&name=${encodeURIComponent(name)}` : ''}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: secret,
          Token: accessToken,
        },
        body: JSON.stringify({}),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      devLog("Backend rejected booking OTP →", data.message || "Unknown error");
      return NextResponse.json(
        { error: data.message || "Invalid OTP. Please try again." },
        { status: res.status }
      );
    }

    if (!data.jwt?.access_token) {
      devLog("Backend did not return new JWT!");
      return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
    }

    devLog("BOOKING OTP VERIFIED → New JWT received");
    devLog("User name:", data.name, "| suid from JWT:", data.jwt.suid);

    const userSessionData = {
      suid: data.jwt.suid || 0,
      name: data.name || "User",
      phone: "",
      email: "",
      avatarUrl: "",
      firstTimeUser: 0,
      savedAt: Date.now(),
    };

    const response = NextResponse.json({
      success: true,
      data: {
        name: data.name,
        jwt: data.jwt,
      },
    });


    response.cookies.set(accessTokenCookieName, data.jwt.access_token, COOKIE_OPTIONS);

    if (data.jwt.refresh_token) {
      response.cookies.set(refreshTokenCookieName, data.jwt.refresh_token, COOKIE_OPTIONS);
    }

    response.cookies.set(expiresInCookieName, data.jwt.expires_in, COOKIE_OPTIONS);

    response.cookies.set(userSessionCookieName, JSON.stringify(userSessionData), COOKIE_OPTIONS);

    response.cookies.delete(tempAccessTokenCookieName);



    devLog("BOOKING LOGIN COMPLETE → access_token + user_session updated → user now fully logged in");

    return response;
  } catch (error: any) {
    devLog("FATAL ERROR in booking verify:", error.message || error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

// export async function POST(request: NextRequest) {
//   try {
//     const { bookingId, otp, accessToken } = await request.json();

//     if (!bookingId || !otp || !accessToken) {
//       return NextResponse.json(
//         { error: "Missing required fields" },
//         { status: 400 }
//       );
//     }

//     if (otp.length !== 6) {
//       return NextResponse.json(
//         { error: "Please enter a valid 6-digit OTP" },
//         { status: 400 }
//       );
//     }

//     const secret = process.env.NEXT_PUBLIC_SECRET!;

//     const response = await fetch(
//       `${AppLinks.baseApiUrl}/web/v2/booking/${bookingId}/verify?otp=${otp}`,
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: secret,
//           Token: accessToken,
//         },
//         body: JSON.stringify({}),
//       }
//     );

//     if (!response.ok) {
//       const errorData = await response.json().catch(() => ({}));
//       return NextResponse.json(
//         { error: errorData.message || "Invalid OTP. Please try again." },
//         { status: response.status }
//       );
//     }

//     const data = await response.json().catch(() => ({}));

//     return NextResponse.json({ success: true, data });
//   } catch (error: any) {
//     return NextResponse.json(
//       { error: error.message || "Something went wrong. Please try again." },
//       { status: 500 }
//     );
//   }
// }