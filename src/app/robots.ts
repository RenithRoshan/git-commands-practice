import { getBaseUrl } from "@/lib/utils/utils";
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
      const baseUrl = getBaseUrl();
    
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/private", "/api"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}