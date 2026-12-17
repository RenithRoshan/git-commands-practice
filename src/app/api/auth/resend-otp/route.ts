import { tempAccessTokenCookieName } from "@/lib/auth/cookie-options";
import AppLinks from "@/lib/config/AppLinks";
import { devLog } from "@/lib/utils/helpers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {

    try {

        const cookies = request.cookies.getAll();
        console.log("Cookies:", cookies);
    

        const accessTokenTemp = request.cookies.get(tempAccessTokenCookieName)?.value;
        console.log("Cookies accessTokenTemp:", accessTokenTemp); 

        if (!accessTokenTemp) {
            console.log("access_token missing");
            return NextResponse.json({ error: "Session expired" }, { status: 401 });
        }

        const backendUrl = new URL(
            `${AppLinks.baseApiUrl}/api/auth/otp/resend`
        );


        const res = await fetch(backendUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessTokenTemp}`,
            },
        });

        const data = await res.json();

        if (!res.ok) {
            return NextResponse.json({ error: data.message || "OTP Resend Error" }, { status: 400 });
        }


      
        const response = NextResponse.json({
            success: true,
        });


       

        return response;
    } catch (error: any) {
        devLog("OTP resend error:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
}