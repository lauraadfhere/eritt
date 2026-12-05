import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, EmptyState, Page, Section } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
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

  return (
    <>
      <HeroBanner
        title={t({ ar: "المفردات", en: "Vocabulary", fr: "Vocabulaire" })}
        description={t({ ar: "كل كلمات الدروس بالإنجليزية مع شرح بالعربية والفرنسية، وزر استماع لكل كلمة.", en: "Every lesson word in English with Arabic and French glosses, and a listen button for each.", fr: "Tous les mots des leçons en anglais, avec l'arabe et le français, et un bouton d'écoute." })}
        search={{ action: `/${locale}/vocabulary`, placeholder: t({ ar: "ابحث عن كلمة…", en: "Search a word…", fr: "Chercher un mot…" }), defaultValue: q, submit: t({ ar: "بحث", en: "Search", fr: "Rechercher" }) }}
      />
      <LearnShell active="/vocabulary">
      <Page>
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <Link href={`/vocabulary${q ? `?q=${encodeURIComponent(q)}` : ""}`} className={`px-2.5 py-1 ${!level ? "bg-chrome text-white" : "bg-panel-head"}`}>
            {t({ ar: "الكل", en: "All", fr: "Tous" })}
          </Link>
          {LEVELS.map((l) => (
            <Link key={l} href={`/vocabulary?level=${l}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={`px-2.5 py-1 ${level === l ? "bg-chrome text-white" : "bg-panel-head"}`}>
              {l}
            </Link>
          ))}
          <span className="ms-auto text-muted">{t({ ar: `${total} كلمة`, en: `${total} words`, fr: `${total} mots` })}</span>
        </div>
        {groups.length === 0 && <EmptyState>{t({ ar: "لا توجد كلمة مطابقة.", en: "No matching word.", fr: "Aucun mot trouvé." })}</EmptyState>}
        {groups.map(({ lesson, words }) => (
          <Section
            key={lesson.id}
            title={`${lesson.id} · ${lesson.title}`}
            aside={
              <span className="flex items-center gap-2">
                <Badge tone="info">{lesson.cefr}</Badge>
                <Link href={`/lessons/${lesson.slug}`} className="text-[13px] text-link hover:underline">{t({ ar: "الدرس", en: "Lesson", fr: "Leçon" })}</Link>
              </span>
            }
          >
            <div className="overflow-x-auto border border-rule">
              <table className="w-full min-w-[32rem] text-[14px]">
                <thead className="bg-panel-head">
                  <tr>{lesson.vocabHeader.map((h) => <th key={h} scope="col" className="px-3 py-2 text-start font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {words.map((v) => (
                    <tr key={v.en} className="border-t border-rule bg-white">
                      <td className="px-3 py-2 font-medium" lang="en" dir="ltr"><span className="inline-flex items-center gap-1"><ListenButton text={v.en.split("/")[0]} /><InlineMarkdown text={v.en} /></span></td>
                      <td className="px-3 py-2" lang="ar" dir="rtl"><InlineMarkdown text={v.ar} /></td>
                      <td className="px-3 py-2" lang="fr" dir="ltr"><InlineMarkdown text={v.fr} /></td>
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
