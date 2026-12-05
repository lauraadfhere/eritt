// Canonical origin and brand. SEO-facing code (metadata, sitemap, robots) reads from here.
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://eritt.co.uk").replace(/\/+$/, "");
export const SITE_NAME = "I Love English";

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
