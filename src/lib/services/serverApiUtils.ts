import AppLinks from "@/lib/config/AppLinks";
import { BizCardModel } from "@/types/BizCardModel";
import { BizInfo } from "@/types/BizInfo";
import { getBaseUrl } from "../utils/utils";

async function fetchWithAuth(input: RequestInfo, init?: RequestInit): Promise<Response> {
  const token = typeof window === "undefined"
    ? await (await import("@/lib/auth/server-only")).getAccessTokenServer()
    : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...init?.headers,
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  let response = await fetch(input, { ...init, headers });

  if (response.status === 401 && token) {
    const baseUrl = getBaseUrl();
    const refreshResponse = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (refreshResponse.ok) {
      const { access_token } = await refreshResponse.json();
      const newHeaders = {
        ...init?.headers,
        "Content-Type": "application/json",
        Authorization: `Bearer ${access_token}`,
      };
      response = await fetch(input, { ...init, headers: newHeaders });
    }
  }

  return response;
}

function measureApiPerformance<T>(name: string, fn: () => Promise<T>): Promise<T> {
  if (process.env.NODE_ENV === "development") console.time(name);
  return fn().finally(() => {
    if (process.env.NODE_ENV === "development") console.timeEnd(name);
  });
}

class serverApiUtil {
  static secret = process.env.NEXT_PUBLIC_SECRET;

  static async updateBizProfileClickCount(bizId: number, actions: string[] = []): Promise<boolean> {
    return measureApiPerformance("Update Click Count", async () => {
      const baseUrl = getBaseUrl();

      const url = `${baseUrl}/api/biz/profile-analytics`;
      const result = actions.map(a => ({ key: a, value: "1" }));

      const response = await fetchWithAuth(url, {
        method: "POST",
        body: JSON.stringify({
          bizId,
          searchId: "",
          periodId: new Date().toISOString().slice(0, 10).replace(/-/g, ""),
          actions: result,
        }),
      });
      return response.ok;
    });
  }

  static async getBizSearchResult(
    searchTerm: string,
    location: string
  ): Promise<BizCardModel[]> {
    return measureApiPerformance("Biz Search", async () => {
      const baseUrl = getBaseUrl();


      const response = await fetchWithAuth(
        `${baseUrl}/api/biz/search`,
        {
          method: "POST",
          body: JSON.stringify({
            name: searchTerm,
            city: location,
            area: "",
          }),
        }
      );

      const data = await response.json();

      const items = Array.isArray(data) ? data : [];

      return items.map((item: any) => BizCardModel.fromJson(item));
    });
  }

  static async getBizProfile(slug: string): Promise<BizInfo> {
    return measureApiPerformance("Get Biz Profile", async () => {
      const url = `${AppLinks.baseApiUrl}/web/v2/queue/${slug}`;
      const response = await fetchWithAuth(url, { method: "GET" });
      if (!response.ok) throw new Error("Failed to fetch business");
      return response.json();
    });
  }
}

export default serverApiUtil;