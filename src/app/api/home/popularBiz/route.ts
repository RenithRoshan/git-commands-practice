import { NextRequest, NextResponse } from "next/server";
import serverApiUtil from "@/lib/services/serverApiUtils";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get("location") || "";
    
    console.log(`[pbCities] Fetching popular data for location: ${location}`);

    const popularData = await serverApiUtil.getBizSearchResult("", location,);
    
    console.log(`[pbCities] popularData count: ${Array.isArray(popularData) ? popularData.length : 0}`);
    
    // Ensure we always return an array
    const data = Array.isArray(popularData) ? popularData : [];
    
    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  } catch (error) {
    console.error("[pbCities] Popular API error:", error);
    // Return empty array with 200 status to prevent client-side errors
    return NextResponse.json([], { 
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  }
}
