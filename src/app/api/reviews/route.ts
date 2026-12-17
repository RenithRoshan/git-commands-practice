import { NextResponse, NextRequest } from "next/server";
import { z } from "zod";
import AppLinks from "@/lib/config/AppLinks";
import { PaginationProps } from "@/types/PaginationProps";
import { ViewAllReviewProps } from "@/types/ViewAllReviews";

export const runtime = "nodejs";

interface GetReviewsRequest {
  rating: number;
  pageSize: number;
  pageNo: number;
  slug: string;
}

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as GetReviewsRequest;

    const apiUrl = `${AppLinks.baseApiUrl}/web/v2/biz/${body.slug}/reviews?rating=${body.rating}&pageSize=${body.pageSize}&pageNo=${body.pageNo}`;

    console.log("=====apiUrl=======", apiUrl);

    const res = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: secret,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("GET Reviews failed:", res.status, errorText);
      return NextResponse.json(
        { error: "Failed to fetch reviews" },
        { status: res.status },
      );
    }

    const json: ViewAllReviewProps = await res.json();

    return NextResponse.json(json);
  } catch (error: any) {
    console.error("Reviews fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews", details: error.message },
      { status: 500 },
    );
  }
}
