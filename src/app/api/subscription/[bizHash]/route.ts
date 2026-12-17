import { NextResponse, NextRequest } from "next/server";
import { z } from "zod";
import AppLinks from "@/lib/config/AppLinks";
import { PaginationProps } from "@/types/PaginationProps";
import { ViewAllReviewProps } from "@/types/ViewAllReviews";
import { MySubscriptions } from "@/types/MySubscription";
import { getAccessTokenServer, getSessionServer } from "@/lib/auth/server-only";
import { getDb } from "@/lib/mongo";

export const runtime = "nodejs";

const secret = process.env.NEXT_PUBLIC_SECRET!;
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bizHash: string }> },
) {
  const { bizHash } = await params;
  const accessToken = await getAccessTokenServer();
  const db = await getDb();
  const bizInfo = await db
    .collection("bizProfile")
    .findOne({ bizHash: bizHash });

  console.log(
    "bizInfo?.bizHash, bizInfo?.bizId =>",
    bizInfo?.bizHash,
    bizInfo?.bizId,
  );

  if (!bizHash || !accessToken) {
    return NextResponse.json(
      { success: false, error: "Invalid bizHash or missing token" },
      { status: 400 },
    );
  }

  try {
    const apiUrl = `${AppLinks.baseApiUrl}/api/biz/${bizHash}/e-nach/subscriptions`;

    const res = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("GET Subscriptions failed:", res.status, errorText);
      return NextResponse.json(
        { error: "Failed to fetch subscriptions" },
        { status: res.status },
      );
    }

    const json: MySubscriptions = await res.json();
    return NextResponse.json({
      bizId: bizInfo?.bizId,
      subscription: json,
    });
  } catch (error: any) {
    console.error("Subscriptions fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscriptions", details: error.message },
      { status: 500 },
    );
  }
}
