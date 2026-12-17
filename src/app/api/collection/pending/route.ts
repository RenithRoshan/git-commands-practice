import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getSessionServer } from "@/lib/auth/server-only";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);

    const session = await getSessionServer();
    const currentToken = session?.accessToken;

    if (!session?.accessToken) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    const res = await fetch(
        `${AppLinks.baseApiUrl}/web/v2/collections/pending`,
        {
            method: "GET",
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
        }
    );

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error("Fetch pending mandates failed:", res.status, errorData);

        return NextResponse.json(
            { error: errorData.message || "Failed to fetch pending mandates" },
            { status: res.status }
        );
    }

    const data = await res.json();

    return NextResponse.json({ data });
}
