import type { Metadata } from "next";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, EmptyState, Page, Section } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { ListenButton } from "@/components/learn/Exercises";
import { InlineMarkdown } from "@/components/learn/Markdown";
import { getSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { lessons, LEVELS } from "@/lib/library";

export async function generateMetadata({ params }: PageProps<"/[locale]/vocabulary">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "المفردات", en: "Vocabulary", fr: "Vocabulaire" }) };
}

export default async function VocabularyPage({ params, searchParams }: PageProps<"/[locale]/vocabulary">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const q = String(sp.q ?? "").trim().toLowerCase();
  const level = String(sp.level ?? "");
  const groups = lessons
    .filter((l) => !level || l.cefr.includes(level))
    .map((l) => ({ lesson: l, words: l.vocabulary.filter((v) => !q || `${v.en} ${v.ar} ${v.fr}`.toLowerCase().includes(q)) }))
    .filter((g) => g.words.length);
  const total = groups.reduce((n, g) => n + g.words.length, 0);
  const totalAll = lessons.reduce((n, l) => n + l.vocabulary.length, 0);

  const chip = (href: string, label: string, active: boolean) => (
    <Link
      key={href + label}
      href={href}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
        active ? "border-ink bg-ink text-sun shadow-[0_6px_14px_-6px_rgba(20,20,20,0.5)]" : "border-line bg-white text-text hover:border-ink/50 hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <>
      {/* Clean centred hero — no header search; it lives in the toolbar below */}
      <section className="relative overflow-hidden bg-sun text-ink">
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-9 text-center sm:py-12">
          <h1 className="font-display text-balance text-[2rem] font-medium leading-[1.12] tracking-tight sm:text-[2.5rem]">
            {t({ ar: "المفردات", en: "Vocabulary", fr: "Vocabulaire" })}
          </h1>
          <svg aria-hidden viewBox="0 0 220 14" className="mt-2.5 h-3 w-48 -rotate-1 text-link" fill="none" stroke="currentColor" strokeLinecap="round">
            <path d="M4 8 C 40 3, 80 11, 112 7 S 180 4, 216 8" strokeWidth="3.4" />
            <path d="M14 11.5 C 60 8.5, 140 12.5, 206 10.5" strokeWidth="2" opacity="0.45" />
          </svg>
          <p className="mt-4 max-w-2xl text-pretty text-[0.95rem] leading-relaxed text-ink/75">
            {t({
              ar: "كل كلمات الدروس بالإنجليزية مع شرح بالعربية والفرنسية، وزر استماع لكل كلمة.",
              en: "Every lesson word in English with Arabic and French glosses, and a listen button for each.",
              fr: "Tous les mots des leçons en anglais, avec l'arabe et le français, et un bouton d'écoute.",
            })}
          </p>
          <dl className="mt-5 flex items-center justify-center gap-7 sm:gap-9">
            <div className="text-center">
              <dd className="font-display text-[24px] font-bold leading-none">{totalAll}</dd>
              <dt className="mt-1 text-[12px] font-semibold text-ink/60">{t({ ar: "كلمة", en: "words", fr: "mots" })}</dt>
            </div>
            <div className="border-s border-ink/15 ps-7 text-center sm:ps-9">
              <dd className="font-display text-[24px] font-bold leading-none">{lessons.length}</dd>
              <dt className="mt-1 text-[12px] font-semibold text-ink/60">{t({ ar: "درساً", en: "lessons", fr: "leçons" })}</dt>
            </div>
            <div className="border-s border-ink/15 ps-7 text-center sm:ps-9">
              <dd className="font-display text-[24px] font-bold leading-none">3</dd>
              <dt className="mt-1 text-[12px] font-semibold text-ink/60">{t({ ar: "لغات", en: "languages", fr: "langues" })}</dt>
            </div>
          </dl>
        </div>
      </section>
      <LearnShell active="/vocabulary">
      <Page>
        {/* Toolbar — search + level chips + live count */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-[0_1px_2px_rgba(20,20,20,0.05)]">
          <form action={`/${locale}/vocabulary`} role="search" className="flex h-11 min-w-52 flex-1 items-center gap-2 rounded-xl border border-line bg-panel/50 px-3.5 transition focus-within:border-ink focus-within:bg-white focus-within:ring-2 focus-within:ring-sun/70">
            <Search className="size-4 shrink-0 text-muted" aria-hidden />
            <label className="sr-only" htmlFor="vocab-search">
              {t({ ar: "ابحث عن كلمة", en: "Search a word", fr: "Chercher un mot" })}
            </label>
            <input
              id="vocab-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder={t({ ar: "ابحث عن كلمة…", en: "Search a word…", fr: "Chercher un mot…" })}
              className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-text outline-none placeholder:text-muted/70"
            />
            {level && <input type="hidden" name="level" value={level} />}
          </form>
          <div className="flex flex-wrap items-center gap-1.5">
            {chip(`/vocabulary${q ? `?q=${encodeURIComponent(q)}` : ""}`, t({ ar: "الكل", en: "All", fr: "Tous" }), !level)}
            {LEVELS.map((l) => chip(`/vocabulary?level=${l}${q ? `&q=${encodeURIComponent(q)}` : ""}`, l, level === l))}
          </div>
          <span className="ms-auto pe-1 text-[13px] font-semibold text-muted">{t({ ar: `${total} كلمة`, en: `${total} words`, fr: `${total} mots` })}</span>
        </div>

        {groups.length === 0 && (
          <EmptyState action={<Link href="/vocabulary" className="text-link underline">{t({ ar: "امسح البحث", en: "Clear search", fr: "Effacer" })}</Link>}>
            {t({ ar: "لا توجد كلمة مطابقة.", en: "No matching word.", fr: "Aucun mot trouvé." })}
          </EmptyState>
        )}
        {groups.map(({ lesson, words }) => (
          <Section
            key={lesson.id}
            title={`${lesson.id} · ${lesson.title}`}
            aside={
              <span className="flex items-center gap-2">
                <Badge tone="info">{lesson.cefr}</Badge>
                <Link href={`/lessons/${lesson.slug}`} className="text-[13px] font-semibold text-link hover:underline">{t({ ar: "الدرس", en: "Lesson", fr: "Leçon" })}</Link>
              </span>
            }
          >
            <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(20,20,20,0.05)]">
              <table className="w-full min-w-[32rem] text-[14px]">
                <thead className="bg-panel/70 text-[12.5px]">
                  <tr>{lesson.vocabHeader.map((h) => <th key={h} scope="col" className="px-4 py-2.5 text-start font-bold text-text/80">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {words.map((v) => (
                    <tr key={v.en} className="border-t border-line/70 bg-white transition hover:bg-sun-soft/40">
                      <td className="px-4 py-2.5 font-medium text-ink" lang="en" dir="ltr"><span className="inline-flex items-center gap-1.5"><ListenButton text={v.en.split("/")[0]} /><InlineMarkdown text={v.en} /></span></td>
                      <td className="px-4 py-2.5 text-text" lang="ar" dir="rtl"><InlineMarkdown text={v.ar} /></td>
                      <td className="px-4 py-2.5 text-text" lang="fr" dir="ltr"><InlineMarkdown text={v.fr} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        ))}
      </Page>
      </LearnShell>
    </>
  );
}
