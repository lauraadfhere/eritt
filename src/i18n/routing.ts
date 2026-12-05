import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Arabic is the default (RTL). French and English follow (errit.md §14.1).
  // To add a language: add its code here and create messages/<code>.json.
  locales: ["ar", "fr", "en"],
  defaultLocale: "ar",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
