import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ slug: string; campId: string }> }
) {
    const { slug, campId } = await context.params;


    if (!slug || !campId) {
        return NextResponse.json(
            { success: false, error: "Missing slug or campId" },
            { status: 400 }
        );
    }
    const secret = process.env.NEXT_PUBLIC_SECRET!;

    const { getAccessTokenServer: getAccessToken } = await import("@/lib/auth/server-only");

    const currentToken = await getAccessToken();

    const url = new URL(request.url);
    const couponCode = url.searchParams.get("couponCode") || "";
    const latitude = url.searchParams.get("latitude") || "";
    const longitude = url.searchParams.get("longitude") || "";
    const od = url.searchParams.get("od") || "0";

    try {
        const backendUrl = new URL(`${AppLinks.baseApiUrl}/web/v2/biz/${slug}/campaigns/${campId}/viewed`);

        if (couponCode) backendUrl.searchParams.append("couponCode", couponCode);
        if (latitude) backendUrl.searchParams.append("latitude", latitude);
        if (longitude) backendUrl.searchParams.append("longitude", longitude);
        if (od) backendUrl.searchParams.append("od", od);

        console.log(`Tracking campaign view: ${backendUrl}`);

        const backendResponse = await fetch(backendUrl.toString(), {
            method: "POST",
            headers:   currentToken != null
            ? {
              Authorization: secret!,
              Token: currentToken,
              "Content-Type": "application/json",
            }
            : {
              Authorization: secret!,
              "Content-Type": "application/json",
            },
            credentials: "include",
            cache: "no-store",
        });

        const result = await backendResponse.json();

        console.log("Backend response:", backendResponse.status, result);


        if (!backendResponse.ok) {
            console.error("Campaign view tracking failed:", result);
            return NextResponse.json({ success: false, error: "Tracking failed" }, { status: 200 });
        }

        console.log("Campaign view tracked:", result);

        return NextResponse.json({
            success: true,
            data: result,
        });
    } catch (error: any) {
        console.error("Campaign view API error:", error);
        return NextResponse.json({ success: false, error: "Network error" }, { status: 200 });
    }
}