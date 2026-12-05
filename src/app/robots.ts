import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const privateAreas = ["dashboard", "parent", "teach", "studio", "admin", "profile", "review", "notifications", "subscription"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", ...privateAreas.map((p) => `/*/${p}`)] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
