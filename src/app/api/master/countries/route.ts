import { NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";

export const runtime = "nodejs";

export const revalidate = 86400; 

export async function GET() {
  try {
    const backendUrl = `${AppLinks.baseApiUrl}/app/master/countries`;

    console.log(`Fetching countries from: ${backendUrl}`);

    const res = await fetch(backendUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "force-cache", 
      next: { revalidate: 86400 }, 
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Countries API failed:", res.status, errorText);
      return NextResponse.json(
        { error: "Failed to fetch countries" },
        { status: res.status }
      );
    }

    const countries = await res.json();

    if (!Array.isArray(countries)) {
      console.error("Invalid countries data format");
      return NextResponse.json(
        { error: "Invalid data format" },
        { status: 500 }
      );
    }

    console.log(`Successfully fetched ${countries.length} countries`);

    return NextResponse.json(countries, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  } catch (error: any) {
    console.error("Countries API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}