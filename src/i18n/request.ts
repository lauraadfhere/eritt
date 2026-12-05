import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

type Messages = Record<string, unknown>;

// Missing keys in a locale fall back to English rather than failing the render.
function merge(base: Messages, override: Messages): Messages {
  const out: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const prev = out[key];
    out[key] =
      value && typeof value === "object" && prev && typeof prev === "object"
        ? merge(prev as Messages, value as Messages)
        : value;
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested ?? routing.defaultLocale;
  if (!hasLocale(routing.locales, locale)) notFound();

  const en = (await import("../../messages/en.json")).default as Messages;
  const own = locale === "en" ? en : ((await import(`../../messages/${locale}.json`)).default as Messages);
  return { locale, messages: merge(en, own) };
});
