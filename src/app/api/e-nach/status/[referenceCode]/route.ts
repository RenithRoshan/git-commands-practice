import { NextRequest, NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { getSessionServer } from "@/lib/auth/server-only";

const secret = process.env.NEXT_PUBLIC_SECRET!;

export async function GET(
    _request: NextRequest,
    context: { params: Promise<{ referenceCode: string }> }
) {
    const { referenceCode } = await context.params;

    if (!referenceCode) {
        return NextResponse.json(
            { error: "Missing referenceCode" },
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

    const res = await fetch(
        `${AppLinks.baseApiUrl}/web/v2/enach/status?referenceCode=${referenceCode}`,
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
        console.error("ENach status inquiry failed:", res.status, errorData);

        return NextResponse.json(
            { error: errorData.message || "Failed to fetch ENach status" },
            { status: res.status }
        );
    }

    const data = await res.json();

    return NextResponse.json({ data });
}
