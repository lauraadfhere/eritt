// Demo content for the platform pages. In production these records come from
// Appwrite collections (lessons, tracks, plans, users); until then they are
// seeded here so every page renders without a database.
export type Localized = { ar: string; en: string };

export function pick(locale: string, value: Localized) {
  return locale === "en" ? value.en : value.ar;
}

export function pickAll(locale: string, values: Localized[]) {
  return values.map((value) => pick(locale, value));
}

// Shorthand used by pages: const t = localize(locale); t({ ar, en })
export function localize(locale: string) {
  return (value: Localized) => pick(locale, value);
}
