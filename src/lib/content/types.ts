// Inline copy for pages: const t = localize(locale); t({ ar, en, fr? }).
// French falls back to English until a translation is written.
export type Localized = { ar: string; en: string; fr?: string };

export function pick(locale: string, value: Localized) {
  if (locale === "ar") return value.ar;
  if (locale === "fr") return value.fr ?? value.en;
  return value.en;
}

export function pickAll(locale: string, values: Localized[]) {
  return values.map((value) => pick(locale, value));
}

export function localize(locale: string) {
  return (value: Localized) => pick(locale, value);
}
