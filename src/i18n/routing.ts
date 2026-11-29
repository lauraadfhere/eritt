import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Arabic is the default (RTL). English is available; French is planned.
  // To add a language: add its code here and create messages/<code>.json.
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // Every page is reachable at /<locale>/... (e.g. /ar/about, /en/about).
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
