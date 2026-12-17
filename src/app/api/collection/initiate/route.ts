import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getSessionServer } from "@/lib/auth/server-only";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function POST(request: NextRequest) {
    const body = await request.json();
    const { settlementDate, billNoList } = body;

    if (!settlementDate) {
        return NextResponse.json(
            { error: "Missing required fields" },
            { status: 400 }
        );
    }

    const session = await getSessionServer();
    const currentToken = session?.accessToken;

    if (!session?.accessToken) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    const res = await fetch(`${AppLinks.baseApiUrl}/web/v2/collections/batches`, {
        method: "POST",
        headers: currentToken
            ? {
                Authorization: secret!,
                Token: currentToken,
                "Content-Type": "application/json",
            }
            : {
                Authorization: secret!,
                "Content-Type": "application/json",
            },
        // The API requires enachRequestIds, but selects the bills by billNoList
        body: JSON.stringify({ settlementDate, enachRequestIds: [], billNoList }),
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error("Initiate collection failed:", res.status, errorData);

        return NextResponse.json(
            { error: errorData.message || "Failed to initiate collection" },
            { status: res.status }
        );
    }

    const data = await res.json();

    console.log("Initiate collection response =>", data);

    return NextResponse.json({
        data,
        message: "Collection initiated successfully",
    });
}
