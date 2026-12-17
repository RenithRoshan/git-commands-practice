import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getAccessTokenServer, getSessionServer } from "@/lib/auth/server-only";
const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ bizId: string }> }
) {
  const { bizId } = await ctx.params;

  console.log("bizId param:", bizId);
  try {



    console.log(`Cancelling booking for bizId: ${JSON.stringify(req)}`);

    const searchParams = req.nextUrl.searchParams;
    const bizHash = searchParams.get("bizHash");

    const operId = searchParams.get("operId");
    const bookingId = searchParams.get("bookingId");
    const reasonCode = searchParams.get("reasonCode");
    const reason = searchParams.get("reason") || "";

    console.log("params:", { bizId, bizHash, operId, bookingId, reasonCode, reason });


    if (!bizId || !operId || !bookingId) {
      return NextResponse.json(
        { error: "Missing required parameters: bizId, operId, or bookingId" },
        { status: 400 }
      );
    }

    if (!reasonCode) {
      return NextResponse.json(
        { error: "reasonCode is required" },
        { status: 400 }
      );
    }


    const backendUrl = `${AppLinks.baseApiUrl}/web/v2/booking/${bookingId}/cancel?reasonCode=${encodeURIComponent(reasonCode)}&reason=${encodeURIComponent(reason)}`;

    console.log("Cancelling booking →", backendUrl);

    const accessToken = await getAccessTokenServer();
    console.log("Access token retrieved for cancellation. ",accessToken ? "Token exists." : "No token found.");

    if (!accessToken) {
      return NextResponse.json(
        { error: "Unauthorized", reason: "session_expired" },
        { status: 401 }
      );
    }

    const proxyRes = await fetch(backendUrl, {
      method: "POST",
      headers: {
    
              Authorization: secret,
      "Content-Type": "application/json",
      Token: accessToken,

      },
      credentials: "include",
      cache: "no-store",
    });

    if (!proxyRes.ok) {
      const errorData = await proxyRes.json().catch(() => ({}));
      console.error("Booking cancellation failed:", proxyRes.status, errorData);
      return NextResponse.json(
        { error: errorData.message || "Failed to cancel booking" },
        { status: proxyRes.status }
      );
    }

    const result = await proxyRes.json();
    console.log("Booking cancelled successfully:", result);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    return NextResponse.json(
      { error: "Server error. Please try again." },
      { status: 500 }
    );
  }
}