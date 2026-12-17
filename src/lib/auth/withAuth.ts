import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionServer } from "./server-only";
import { measureApiPerformance } from "@/lib/utils/measureApiPerformance";
import { getBaseUrl } from "../utils/utils";
import { accessTokenCookieName, COOKIE_OPTIONS, expiresInCookieName, refreshTokenCookieName, userSessionCookieName } from "./cookie-options";

export type AuthSession = NonNullable<Awaited<ReturnType<typeof getSessionServer>>> & {
  accessToken: string;
};

type Handler = (
  session: AuthSession | null,   
  request?: Request
) => Promise<NextResponse>;   

export const withAuth = (handler: Handler) => {
  return async (request?: Request): Promise<NextResponse> => {
    return measureApiPerformance(
      "withAuth → Optional Auth Route",
      async () => {
        console.group("withAuth (optional)");

        let session = await getSessionServer();

          if (session === null || session.accessToken === undefined) {
          console.warn("Session still invalid after refresh → returning null");
          console.groupEnd();
          return handler(null, request);
        }

        if (session?.accessToken) {
          console.info("✅ Session valid (cache hit)");
          console.table({
            suid: session.suid,
            email: session.email,
          });

          console.groupEnd();
          return handler(session as AuthSession, request);
        }

        console.warn("No valid session → attempting silent refresh");

        const originalCookies = request?.headers.get("cookie") || "";
        const baseUrl = getBaseUrl();

        const refreshResponse = await fetch(`${baseUrl}/api/auth/refresh`, {
          method: "POST",
          credentials: "include",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
            ...(originalCookies && { cookie: originalCookies }),
          },
        });

        console.log("Refresh API status:", refreshResponse.status);

        if (!refreshResponse.ok) {
          console.warn("Refresh failed → proceeding without session");

          const cookieStore = await cookies();
          [accessTokenCookieName, refreshTokenCookieName, userSessionCookieName].forEach((c) =>
            cookieStore.delete(c)
          );

          localStorage.setItem("bizRoles", "[]");

          console.groupEnd();

          return handler(null, request);
        }

        const refreshData = await refreshResponse.json();

        const cookieStore = await cookies();
        cookieStore.set(accessTokenCookieName, refreshData.accessToken, COOKIE_OPTIONS);
        if (refreshData.expiresIn) {
          cookieStore.set(expiresInCookieName, refreshData.expiresIn, COOKIE_OPTIONS);
        }

        const userCookie = cookieStore.get(userSessionCookieName)?.value;
        const user = userCookie ? JSON.parse(userCookie) : {};

        session = {
          suid: user.suid,
          name: user.name || "User",
          phone: user.phone || "",
          avatarUrl: user.avatarUrl || "",
          email: user.email || "",
          accessToken: refreshData.accessToken,
          birthDate: user.birthDate || 0,
          annivDate: user.annivDate || 0,
          gender: user.gender || "",
          loginMode: user.loginMode ?? null,
          expiresAt: new Date(refreshData.expiresIn).getTime(),
          appTestUser: user.appTestUser || ""
        };

        localStorage.setItem("bizRoles", JSON.stringify(refreshData.bizRoles || []));

        if (!session?.accessToken) {
          console.warn("Session still invalid after refresh → returning null");
          console.groupEnd();
          return handler(null, request);
        }

        console.info("🚀 Fresh session established");
        console.table({
          suid: session.suid,
          email: session.email,
        });

        console.groupEnd();

        return handler(session as AuthSession, request);
      }
    );
  };
};