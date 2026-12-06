import { lessons } from "@/lib/library";

export type DictEntry = { en: string; ar: string; fr: string; level: string; lessonSlug: string; lessonTitle: string };

const LEVEL_OF = (cefr: string) => cefr.slice(0, 2);

// Flattened EN→AR/FR dictionary from every lesson's vocabulary table,
// deduplicated by English headword (first lesson wins).
export const dictionary: DictEntry[] = (() => {
  const seen = new Set<string>();
  const out: DictEntry[] = [];
  for (const l of lessons) {
    for (const v of l.vocabulary) {
      const key = v.en.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push({ en: v.en.trim(), ar: v.ar, fr: v.fr, level: LEVEL_OF(l.cefr), lessonSlug: l.slug, lessonTitle: l.title });
    }
  }
  return out.sort((a, b) => a.en.localeCompare(b.en));
})();

export const DICT_LEVELS = [...new Set(dictionary.map((d) => d.level))].sort();
