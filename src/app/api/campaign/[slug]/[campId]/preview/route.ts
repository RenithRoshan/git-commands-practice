import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; campId: string }> }
) {
  const { slug, campId } = await params;

  if (!slug || !campId) {
    return NextResponse.json(
      { success: false, error: "Missing slug or campaign ID" },
      { status: 400 }
    );
  }

  try {
    const backendUrl = `${AppLinks.baseApiUrl}/web/v2/biz/${slug}/campaigns/${campId}/preview`;

    console.log(`Fetching campaign preview: ${backendUrl}`);
        const secret = process.env.NEXT_PUBLIC_SECRET!;


    const res = await fetch(backendUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
         Authorization: secret!,
       
      },
      cache: "no-store", 
    });

    console.log(`Received response with status: ${res.status}`);

    if (!res.ok) {
      const errorText = await res.text().catch(() => "Unknown error");
      console.error("Backend preview failed:", res.status, errorText);
      return NextResponse.json(
        { success: false, error: "Failed to fetch campaign preview" },
        { status: res.status }
      );
    }

    const data = await res.json();

    if (!data.title) {
      return NextResponse.json(
        { success: false, error: "Invalid campaign preview data" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });

  } catch (error: any) {
    console.error("Campaign preview proxy error:", error);
    return NextResponse.json(
      { success: false, error: "Server error while fetching preview" },
      { status: 500 }
    );
  }
}