import type { Locale } from "./routing";
import { routing } from "./routing";

export { type Locale };

export const LOCALES = routing.locales;
export const DEFAULT_LOCALE = routing.defaultLocale;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function getLocaleFromPath(pathname: string): Locale {
  const firstSegment = pathname.split(/[/?#]/, 2)[1];
  return isLocale(firstSegment) ? firstSegment : DEFAULT_LOCALE;
}

export function localizedPath(locale: Locale, pathname: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const firstSegment = path.split(/[/?#]/, 2)[1];

  if (isLocale(firstSegment)) {
    return path.replace(/^\/[^/?#]+/, `/${locale}`);
  }

  return `/${locale}${path}`;
}

export const localeNames: Record<Locale, string> = {
  ar: "العربية",
  fr: "Français",
  en: "English",
};
