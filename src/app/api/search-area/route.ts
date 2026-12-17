import AppLinks from "@/lib/config/AppLinks";
import { CityList } from "@/types/CityList";
import { NextRequest, NextResponse } from "next/server";


const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function GET(req: NextRequest) {
    const location = req.nextUrl.searchParams.get("location");

    if (!location) {
        return NextResponse.json(
            { error: "location query param is required" },
            { status: 400 }
        );
    }

    try {
        const res = await fetch(
            `${AppLinks.baseApiUrl}/web/v2/areas/search?location=${encodeURIComponent(location)}`,
            {
                method: "GET",
                headers: {
                    Authorization: secret,
                    "Content-Type": "application/json",
                },
                cache: "no-store",
            }
        );

        if (!res.ok) {
            return NextResponse.json(
                { error: "Failed to fetch data from master API" },
                { status: res.status }
            );
        }

        const data: CityList = await res.json();

        return NextResponse.json(data, { status: 200 });
    } catch (err) {
        return NextResponse.json(
            { error: "Internal server error", details: (err as Error).message },
            { status: 500 }
        );
    }
}
