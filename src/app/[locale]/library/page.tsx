import type { Metadata } from "next";
import { BookOpen, Download, ExternalLink, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Page, PageHeader } from "@/components/ui";
import { dictionary, DICT_LEVELS } from "@/lib/dictionary";
import { courseUnits } from "@/lib/course";
import { references } from "@/lib/content/public";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/library">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "المكتبة والمراجع", en: "Library and references", fr: "Bibliothèque et références" }) };
}

const PAGE = 40;

// §4.10 — EN↔AR/FR dictionary with search + level filter, downloadable word
// lists, graded readings from the course, and trusted external references.
export default async function LibraryPage({ params, searchParams }: PageProps<"/[locale]/library">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const q = (typeof sp.q === "string" ? sp.q : "").trim().toLowerCase();
  const level = typeof sp.level === "string" && DICT_LEVELS.includes(sp.level) ? sp.level : "";
  const support = locale === "fr" ? "fr" : "ar";

  const hits = dictionary.filter((d) => (!level || d.level === level) && (!q || [d.en, d.ar, d.fr].some((s) => s.toLowerCase().includes(q))));
  const shown = hits.slice(0, PAGE);
  const qs = (lvl: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (lvl) p.set("level", lvl);
    const s = p.toString();
    return s ? `/library?${s}` : "/library";
  };
  const readings = courseUnits.filter((u) => u.companions.reading).slice(0, 6);

  return (
    <>
      <PageHeader
        title={t({ ar: "المكتبة والمراجع", en: "Library and references", fr: "Bibliothèque et références" })}
        subtitle={t({ ar: `قاموس إنجليزي-عربي-فرنسي من ${dictionary.length} كلمة، قوائم للتحميل، قراءات متدرّجة ومراجع معتمدة.`, en: `An English–Arabic–French dictionary of ${dictionary.length} words, downloadable lists, graded readings and trusted references.`, fr: `Un dictionnaire anglais–arabe–français de ${dictionary.length} mots, listes téléchargeables, lectures graduées et références.` })}
      >
        <form role="search" className="mt-2 flex w-full max-w-xl">
          {level && <input type="hidden" name="level" value={level} />}
          <input
            name="q"
            defaultValue={q}
            aria-label={t({ ar: "ابحث عن كلمة", en: "Search a word", fr: "Chercher un mot" })}
            placeholder={t({ ar: "ابحث بالإنجليزية أو العربية أو الفرنسية…", en: "Search in English, Arabic or French…", fr: "Chercher en anglais, arabe ou français…" })}
            className="h-12 min-w-0 flex-1 border border-ink/20 bg-white px-4 text-[15px] text-ink outline-none focus:border-ink"
          />
          <button type="submit" className="grid h-12 w-14 place-items-center bg-ink text-sun" aria-label={t({ ar: "ابحث", en: "Search", fr: "Rechercher" })}>
            <Search className="size-5" aria-hidden />
          </button>
        </form>
      </PageHeader>

      <Page>
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "القاموس", en: "Dictionary", fr: "Dictionnaire" })}</h2>
            <div className="flex flex-wrap gap-2">
              {["", ...DICT_LEVELS].map((lvl) => (
                <Link key={lvl || "all"} href={qs(lvl)} className={`border px-3.5 py-1.5 text-[13px] font-bold ${level === lvl ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>
                  {lvl || t({ ar: "الكل", en: "All", fr: "Tout" })}
                </Link>
              ))}
            </div>
          </div>
          <p className="mt-2 text-[13px] text-muted" dir="auto">
            {t({ ar: `${hits.length} نتيجة`, en: `${hits.length} results`, fr: `${hits.length} résultats` })}
            {hits.length > PAGE && ` · ${t({ ar: `عرض أول ${PAGE}`, en: `showing first ${PAGE}`, fr: `${PAGE} premiers` })}`}
          </p>
          {shown.length === 0 ? (
            <p className="mt-4 border border-rule bg-panel p-6 text-muted">{t({ ar: "لا توجد كلمة مطابقة.", en: "No matching word.", fr: "Aucun mot trouvé." })}</p>
          ) : (
            <div className="mt-4 overflow-x-auto border border-rule">
              <table className="w-full text-[14px]">
                <thead className="bg-panel text-start text-[12px] font-bold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 text-start">English</th>
                    <th className="px-4 py-3 text-start">{support === "fr" ? "Français" : "العربية"}</th>
                    <th className="px-4 py-3 text-start">{t({ ar: "المستوى", en: "Level", fr: "Niveau" })}</th>
                    <th className="px-4 py-3 text-start">{t({ ar: "الدرس", en: "Lesson", fr: "Leçon" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {shown.map((d) => (
                    <tr key={d.en} className="hover:bg-sun-soft/50">
                      <td className="px-4 py-2.5 font-semibold text-ink" lang="en" dir="ltr">{d.en}</td>
                      <td className="px-4 py-2.5 text-text" lang={support} dir={support === "ar" ? "rtl" : "ltr"}>{support === "fr" ? d.fr : d.ar}</td>
                      <td className="px-4 py-2.5"><span className="bg-sun px-2 py-0.5 text-[12px] font-bold text-ink">{d.level}</span></td>
                      <td className="px-4 py-2.5">
                        <Link href={`/lessons/${d.lessonSlug}`} className="text-link hover:underline" lang="en">{d.lessonTitle}</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "قوائم مفردات للتحميل", en: "Downloadable word lists", fr: "Listes à télécharger" })}</h2>
            <p className="mt-1 text-[14px] text-muted">{t({ ar: "ملفات CSV تُفتح في Excel أو على الهاتف.", en: "CSV files that open in Excel or on your phone.", fr: "Fichiers CSV pour Excel ou mobile." })}</p>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[...DICT_LEVELS, "all"].map((lvl) => (
                <li key={lvl}>
                  <a href={`/${locale}/library/words/${lvl.toLowerCase()}`} download className="flex items-center justify-between gap-2 border border-rule px-4 py-3 text-[14px] font-bold text-ink transition hover:border-ink hover:bg-sun-soft">
                    {lvl === "all" ? t({ ar: "الكل", en: "All levels", fr: "Tout" }) : lvl}
                    <Download className="size-4" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "قراءات متدرّجة", en: "Graded readings", fr: "Lectures graduées" })}</h2>
            <ul className="mt-4 divide-y divide-rule border-y border-rule">
              {readings.map((u) => (
                <li key={u.slug}>
                  <Link href={`/course/${u.slug}`} className="flex items-center gap-3 py-3 hover:bg-panel">
                    <BookOpen className="size-4 shrink-0 text-ink" aria-hidden />
                    <span className="flex-1 font-semibold text-ink" lang="en">{u.companions.reading?.title ?? u.title}</span>
                    <span className="text-[12px] font-bold text-muted">{u.cefr}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "مراجع معتمدة", en: "Trusted references", fr: "Références fiables" })}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {references.map((r) => (
              <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer" className="group border border-rule p-5 transition hover:border-ink">
                <span className="text-[12px] font-bold uppercase tracking-wider text-muted">{t(r.kind)}</span>
                <h3 className="mt-2 flex items-center gap-1.5 font-display text-[17px] font-bold text-ink">
                  {r.name}
                  <ExternalLink className="size-3.5 opacity-60" aria-hidden />
                </h3>
                <p className="mt-1 text-[13px] text-muted">{t(r.note)}</p>
              </a>
            ))}
          </div>
          <Link href="/references" className="mt-4 inline-block text-[14px] font-bold text-link hover:underline">
            {t({ ar: "كل المراجع ←", en: "All references →", fr: "Toutes les références →" })}
          </Link>
        </section>
      </Page>
    </>
  );
}
