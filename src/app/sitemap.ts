import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { lessons } from "@/lib/library";
import { ideaSlugs } from "@/lib/key-ideas";
import { SITE_URL } from "@/lib/site";

const STATIC_PATHS = [
  "",
  "/lessons",
  "/path",
  "/professions",
  "/how-it-works",
  "/pricing",
  "/partnerships",
  "/about",
  "/key-ideas",
  "/references",
  "/contact",
  "/contact",
  "/privacy",
  "/terms",
  "/certificates/verify",
  "/setup/profile",
  "/setup/placement",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...STATIC_PATHS, ...ideaSlugs.map((s) => `/key-ideas/${s}`), ...lessons.map((l) => `/lessons/${l.slug}`)];
  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: new Date(),
      changeFrequency: path === "" ? "daily" : "weekly",
      priority: path === "" ? 1 : path.startsWith("/lessons/") ? 0.7 : 0.8,
      alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`])) },
    })),
  );
}
