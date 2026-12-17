import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { z } from "zod";
import { getSessionServer } from "@/lib/auth/server-only";
import { UserType } from "@/enums/UserType";

export const runtime = "nodejs";

const UserActionSchema = z.object({
    bizId: z.number(),
    searchId: z.string().optional().default(""),
    periodId: z.number(),
    userType: z.enum([
        UserType.CUSTOMER,
        UserType.OWNER,
        UserType.STAFF,
        UserType.TECH_SUPPORT,
    ]),
    actions: z.array(
        z.object({
            key: z.string(),
            value: z.number(),
        })
    ),
});

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = UserActionSchema.parse(body);

        console.log("UserAction API =>", JSON.stringify(body));

        const db = await getDb();
        const collection = db.collection("userActions");

        const session = await getSessionServer();
        const suid = session?.suid ?? 0;

        const actionFields: Record<string, number> = {};

        for (const action of data.actions) {
            if (!action.key) continue;

            actionFields[action.key] = (actionFields[action.key] ?? 0) + action.value;
        }

        const doc = {
            bizId: data.bizId,
            suid,
            userType: data.userType,
            searchId: data.searchId,
            periodId: data.periodId,
            ...actionFields,
            createdAt: new Date(),
        };

        await collection.insertOne(doc);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("UserAction Insert Error:", error);

        return NextResponse.json(
            {
                error: "Internal Server Error",
                details: error.message,
            },
            { status: 500 }
        );
    }
}
