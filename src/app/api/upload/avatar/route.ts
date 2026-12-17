import { NextResponse } from "next/server";
import AppLinks from "@/lib/config/AppLinks";
import { withAuth, AuthSession } from "@/lib/auth/withAuth";

const handleAvatarUpload = async (session: AuthSession | null, request: Request) => {
    if (!session || !session.accessToken) {
        return NextResponse.json(
            { error: "Session refreshing — please try again" },
            { status: 401 }
        );
    }

    try {
        const formData = await request.formData();
        const file = formData.get("image") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No avatar file provided" }, { status: 400 });
        }

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({ error: "Only JPEG, PNG, WebP allowed" }, { status: 400 });
        }

        if (file.size > 5 * 1024 * 1024) { // 5MB limit for avatar
            return NextResponse.json({ error: "Avatar too large (max 5MB)" }, { status: 400 });
        }

        const backendUrl = `${AppLinks.baseApiUrl}/api/user/profile/avatar?profileId=${session.suid}`;

        console.log(`Uploading avatar for suid ${session.suid}`);

        const backendResponse = await fetch(backendUrl, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
            },
            body: formData,
        });

        console.info(`Backend response status: ${JSON.stringify(backendResponse)}`);

        const result = await backendResponse.json();

        if (!backendResponse.ok) {
            console.error("Backend avatar upload failed:", result);
            return NextResponse.json(
                { error: result.message || "Avatar upload failed" },
                { status: backendResponse.status }
            );
        }

        return NextResponse.json({
            success: true,
            avatarUrl: result.avatarUrl || result.url || result.data?.url,
            message: "Avatar updated successfully",
        });

    } catch (error: any) {
        console.error("Avatar upload error:", error);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
    }
};

export const POST = withAuth((session, request) =>
    handleAvatarUpload(session, request!)
);