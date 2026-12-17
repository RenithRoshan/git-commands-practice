import { NextResponse, NextRequest } from "next/server"; 
import AppLinks from "@/lib/config/AppLinks"; 
import { ProductProps } from "@/types/BizInfo";

export const runtime = "nodejs";


const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try { 

    const apiUrl = `${AppLinks.baseApiUrl}/web/v2/biz/${slug}/products`; 

    const res = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: secret,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("GET Products failed:", res.status, errorText);
      return NextResponse.json(
        { error: "Failed to fetch products" },
        { status: res.status },
      );
    }

    const json: ProductProps = await res.json();

    return NextResponse.json(json);
  } catch (error: any) {
    console.error("Products fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products", details: error.message },
      { status: 500 },
    );
  }
}
