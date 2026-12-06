import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { lessons } from "@/lib/library";
import { ideaSlugs } from "@/lib/key-ideas";
import { ageStages, blogPosts } from "@/lib/content/pages";
import { SITE_URL } from "@/lib/site";

const STATIC_PATHS = [
  "",
  "/lessons",
  "/course",
  "/path",
  "/tracks",
  "/ages",
  "/professions",
  "/levels",
  "/tests",
  "/library",
  "/learning-modes",
  "/how-it-works",
  "/pricing",
  "/level-test",
  "/partnerships",
  "/about",
  "/blog",
  "/key-ideas",
  "/references",
  "/help",
  "/contact",
  "/privacy",
  "/terms",
  "/refund",
  "/cookies",
  "/children-privacy",
  "/parental-consent",
  "/certificates/verify",
  "/setup/profile",
  "/setup/placement",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...STATIC_PATHS, ...ideaSlugs.map((s) => `/key-ideas/${s}`), ...ageStages.map((a) => `/ages/${a.slug}`), ...blogPosts.map((p) => `/blog/${p.slug}`), ...lessons.map((l) => `/lessons/${l.slug}`)];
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
