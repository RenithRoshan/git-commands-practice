import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { devLog } from "@/lib/utils/helpers";
import { COOKIE_OPTIONS, expiresInCookieName, refreshTokenCookieName, tempAccessTokenCookieName, userSessionCookieName } from "@/lib/auth/cookie-options"; // your existing options

export async function POST(request: NextRequest) {
    devLog("🔐 Host login attempt");

    try {
        const body = await request.json();
        const { userId } = body;

        if (!userId || !userId.includes("@") || userId.length < 5) {
            return NextResponse.json(
                { error: "Please enter a valid host email or ID" },
                { status: 400 }
            );
        }

        const userAgent = request.headers.get("user-agent") || "Unknown";
        const { getDeviceInfo } = await import("@/lib/utils/userDeviceInfo");
        const device = getDeviceInfo(userAgent);

        const backendUrl = `${AppLinks.baseApiUrl}/auth/staff/biz-profile/login`;

        const backendResponse = await fetch(backendUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: userId.trim().toLowerCase(),
                device,
            }),
        });

        const data = await backendResponse.json();

        if (!backendResponse.ok) {
            devLog("❌ Backend host login failed:", data);
            return NextResponse.json(
                { error: data.message || "Invalid host credentials or login failed" },
                { status: backendResponse.status }
            );
        }

        devLog("✅ Host login successful for:", userId);

        const response = NextResponse.json({
            success: true,
            verified: data.verified,
            suid: data.suid,
            message: data.verified === 1
                ? "Login successful"
                : "OTP sent — please verify",
        });


        response.cookies.set(tempAccessTokenCookieName, data.access_token, COOKIE_OPTIONS);



        if (data.refresh_token) {
            response.cookies.set(refreshTokenCookieName, data.refresh_token, {
                ...COOKIE_OPTIONS,
                maxAge: 30 * 24 * 60 * 60,
            });
        }

        response.cookies.set(expiresInCookieName, data.expires_in, {
            ...COOKIE_OPTIONS,
            maxAge: 60 * 60 * 24 * 7,
        });

        const userSession = {
            suid: data.suid,
            name: userId.split("@")[0], 
            email: userId,
            role: data.role,
            loginType: "QH",
            savedAt: Date.now(),
        };

        response.cookies.set(userSessionCookieName, JSON.stringify(userSession), {
            ...COOKIE_OPTIONS,
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;

    } catch (error: any) {
        console.error("Host login proxy error:", error);
        return NextResponse.json(
            { error: "Server error — please try again" },
            { status: 500 }
        );
    }
}