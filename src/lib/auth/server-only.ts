import { cookies } from "next/headers";
import { devLog } from "@/lib/utils/helpers";
import {
  accessTokenCookieName,
  refreshTokenCookieName,
  userSessionCookieName,
  expiresInCookieName,
} from "./cookie-options";
import { LoginMode } from "@/enums/LoginMode";
import { UserType } from "@/enums/UserType";
import { BizRole, resolveUserType } from "@/lib/utils/authUtils";

export const getAccessTokenServer = async (): Promise<string | null> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(accessTokenCookieName)?.value?.trim();
    if (token) {
      devLog("access_token found →", token.substring(0, 8) + "...");
    } else {
      devLog("No access_token cookie");
    }
    return token || null;
  } catch (err) {
    devLog("Cookie read error:", err);
    return null;
  }
};

export const getRefreshTokenServer = async (): Promise<string | null> => {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(refreshTokenCookieName)?.value;

    console.log("🔍 Refresh Token Debug:");
    console.log("   Exists:", !!refreshToken);
    console.log(
      "   Value :",
      refreshToken ? refreshToken.substring(0, 8) + "..." : "MISSING",
    );
    console.log("   Length:", refreshToken?.length || 0);
    console.log(
      "   All cookies:",
      cookieStore.getAll().map((c) => c.name),
    );
    if (refreshToken) {
      devLog("refresh_token found →", refreshToken.substring(0, 8) + "...");
    } else {
      devLog("No refresh_token cookie");
    }
    return refreshToken || null;
  } catch (err) {
    devLog("Cookie read error:", err);
    return null;
  }
};

export const getSessionServer = async () => {
  const token = await getAccessTokenServer();
  if (!token) {
    devLog("No access_token → session invalid");
    return null;
  }

  const userCookie = (await cookies()).get(userSessionCookieName)?.value;
  const expiresCookie = (await cookies()).get(expiresInCookieName)?.value;
  const loginMode = (await cookies()).get("login_mode")
    ?.value as LoginMode | null;

  if (!userCookie) {
    devLog("No user_session cookie");
    return null;
  }

  if (!expiresCookie) {
    devLog("No expires_in cookie → forcing refresh");
    return null;
  }

  let user;
  try {
    user = JSON.parse(userCookie);
  } catch (err) {
    devLog("user_session parse failed:", err);
    return null;
  }

  const expiresAt = new Date(expiresCookie).getTime();
  const now = Date.now();

  const expiresDate = new Date(expiresAt);
  const nowDate = new Date(now);

  // devLog(`⏰ Expiry Check:`);
  // devLog(`   Expires - ${expiresDate} : ${expiresDate.toISOString()} (${expiresAt})`);
  // devLog(`   Now - ${nowDate} :     ${nowDate.toISOString()} (${now})`);
  // devLog(`   Valid?   ${expiresAt > now ? "YES → proceed" : "NO → trigger refresh"}`);

  if (expiresAt <= now) {
    devLog("⏰ ACCESS TOKEN EXPIRED OR EXPIRED SOON → triggering refresh");
    return null;
  }

  devLog("Valid session → proceeding");

  return {
    suid: user.suid,
    name: user.name || "User",
    phone: user.phone || "",
    avatarUrl: user.avatarUrl || "",
    email: user.email || "",
    accessToken: token,
    birthDate: user.birthDate || 0,
    annivDate: user.annivDate || 0,
    gender: user.gender || "",
    loginMode: loginMode || null,
    expiresAt,
    appTestUser: user.appTestUser || "",
  };
};

export const getUserTypeServer = async ({
  bizId,
  bizRoles,
}: { bizId?: number; bizRoles?: BizRole[] } = {}): Promise<UserType> => {
  try {
    const session = await getSessionServer();

    return resolveUserType({
      appTestUser: session?.appTestUser,
      loginMode: session?.loginMode,
      bizId,
      bizRoles,
    });
  } catch {
    return UserType.CUSTOMER;
  }
};
