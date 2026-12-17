import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { measureApiPerformance } from "@/lib/utils/measureApiPerformance";
import { ApptSlotsQueryDto, ApptSlotListResponse } from "@/types/ApptSlotsDto";
import { AuthSession, withAuth } from "@/lib/auth/withAuth";

export const runtime = "nodejs";
const API_SECRET = process.env.NEXT_PUBLIC_SECRET!;

const handler = async (session: AuthSession | null, req: NextRequest) => {
  return measureApiPerformance("Available Slots API", async () => {
    try {
      const body = (await req.json()) as ApptSlotsQueryDto;

      if (!body.bizId || !body.date) {
        return NextResponse.json(
          { error: "Missing required fields (bizId, date)" },
          { status: 400 }
        );
      }

      const url = `${AppLinks.baseApiUrl}/web/v2/booking/slots`;
      console.log(`POST → ${url}`, body);

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Authorization: API_SECRET,
      };

      if (session?.accessToken) {
        headers["Token"] = session.accessToken;
      }

      const backendRes = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        credentials: "include",
        cache: "no-store",
      });

      if (!backendRes.ok) {
        let errJson: any = null;
        try {
          errJson = await backendRes.json();
        } catch {
          const errText = await backendRes.text();
          errJson = { message: errText };
        }
        return NextResponse.json(errJson, { status: backendRes.status });
      }

      const slots = (await backendRes.json()) as ApptSlotListResponse;
      return NextResponse.json(slots);

    } catch (error) {
      console.error("AvailableSlots API error:", error);
      return NextResponse.json(
        { error: "Internal Server Error" },
        { status: 500 }
      );
    }
  });
};


export const POST = withAuth(handler);
