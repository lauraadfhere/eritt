import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { BookA, Gamepad2, Layers, Menu, Mic, Quote } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Page, Section, Callout } from "@/components/ui";
import { Markdown } from "@/components/learn/Markdown";
import { PronunciationTrainer } from "@/components/learn/PronunciationTrainer";
import { COMPANION_LABELS, courseUnits, getUnit, unitByN, type CourseCompanionKind } from "@/lib/course";
import { localize, type Localized } from "@/lib/content/types";

export function generateStaticParams() {
  return courseUnits.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/course/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const unit = getUnit(slug);
  return { title: unit ? `Unit ${unit.n} — ${unit.title}` : "Unit" };
}

const COMPANION_ORDER: CourseCompanionKind[] = ["speaking", "listening", "reading", "games"];

const TABS: { id: string; label: Localized }[] = [
  { id: "core", label: { ar: "الدرس الأساسي", en: "Core lesson", fr: "Leçon principale" } },
  { id: "pronunciation", label: { ar: "النطق", en: "Pronunciation", fr: "Prononciation" } },
  { id: "vocabulary", label: { ar: "المفردات", en: "Vocabulary", fr: "Vocabulaire" } },
  { id: "grammar", label: { ar: "القاعدة", en: "Grammar", fr: "Grammaire" } },
  { id: "activities", label: { ar: "الأنشطة", en: "Activities", fr: "Activités" } },
];

export default async function CourseUnitPage({ params }: PageProps<"/[locale]/course/[slug]">) {
  const { locale, slug } = await params;
  const t = localize(locale);
  const unit = getUnit(slug);
  if (!unit) notFound();

  const prev = unitByN(unit.n - 1);
  const next = unitByN(unit.n + 1);
  const cover = `/covers/unit-${String(unit.n).padStart(2, "0")}.webp`;
  const practicePhrases = [...unit.expressions, ...unit.vocabulary.map((v) => v.term)];

  const activities: { id: string; icon: ReactNode; title: Localized; meta: Localized; minutes: number }[] = [
    {
      id: "core",
      icon: <Layers className="size-5" aria-hidden />,
      title: { ar: "الدرس الأساسي", en: "Core Lesson", fr: "Leçon principale" },
      meta: { ar: "أهداف · عبارات · مهام", en: "Objectives · expressions · tasks", fr: "Objectifs · expressions · tâches" },
      minutes: 20,
    },
    {
      id: "pronunciation",
      icon: <Mic className="size-5" aria-hidden />,
      title: { ar: "النطق", en: "Pronunciation", fr: "Prononciation" },
      meta: { ar: "قل العبارة واحصل على تقييم فوري", en: "Say the phrase & get scored", fr: "Dites la phrase et soyez noté" },
      minutes: 10,
    },
    {
      id: "vocabulary",
      icon: <BookA className="size-5" aria-hidden />,
      title: { ar: "المفردات", en: "Vocabulary", fr: "Vocabulaire" },
      meta: { ar: `${unit.vocabulary.length} كلمة أساسية`, en: `${unit.vocabulary.length} key words`, fr: `${unit.vocabulary.length} mots clés` },
      minutes: 5,
    },
    {
      id: "grammar",
      icon: <Quote className="size-5" aria-hidden />,
      title: { ar: "القاعدة", en: "Grammar", fr: "Grammaire" },
      meta: { ar: unit.grammar, en: unit.grammar, fr: unit.grammar },
      minutes: 10,
    },
    {
      id: "activities",
      icon: <Gamepad2 className="size-5" aria-hidden />,
      title: { ar: "أنشطة المهارات", en: "Skill activities", fr: "Activités" },
      meta: { ar: "تحدث · استماع · قراءة · ألعاب", en: "Speaking · listening · reading · games", fr: "Oral · écoute · lecture · jeux" },
      minutes: 15,
    },
  ];

  return (
    <>
      {/* Immersive chrome — the site header is hidden on /course/[slug] */}
      <div className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-2.5">
          <Link href="/course" className="inline-flex items-center gap-2 text-[13.5px] font-bold text-ink transition hover:text-link">
            <Menu className="size-4" aria-hidden />
            {t({ ar: "قائمة الدورة", en: "Course menu", fr: "Menu du cours" })}
          </Link>
          <span className="text-[12px] font-bold uppercase tracking-widest text-muted" dir="ltr">
            {t({ ar: "الوحدة", en: "Unit", fr: "Unité" })} {unit.n} / {courseUnits.length}
          </span>
        </div>
      </div>

      {/* Unit band — cloned card header: unit no, title, focus + cover */}
      <header className="bg-link text-white">
        <div className="mx-auto flex max-w-4xl items-center gap-6 px-5 py-7 sm:py-9">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-white/65" dir="ltr">
              {t({ ar: "الوحدة", en: "Unit", fr: "Unité" })} {unit.n}
            </p>
            <h1 className="mt-1 font-display text-3xl font-medium leading-tight sm:text-4xl" lang="en">
              {unit.title}
            </h1>
            <p className="mt-1.5 text-[14px] text-white/80">
              {unit.grammar} · {unit.speakingFocus} · <span dir="ltr">{unit.cefr}</span>
            </p>
          </div>
          <img src={cover} alt="" className="hidden h-24 w-36 shrink-0 rounded-xl object-cover shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] ring-2 ring-white/25 sm:block" />
        </div>
      </header>

      {/* Activity tabs — anchor nav, like the reference lesson tabs */}
      <nav aria-label={t({ ar: "أقسام الوحدة", en: "Unit sections", fr: "Sections" })} className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-4xl items-stretch gap-1 overflow-x-auto px-4 [scrollbar-width:none]">
          {TABS.map((tab, i) => (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              className={`whitespace-nowrap border-b-[3px] px-4 py-3 text-[13.5px] font-semibold transition ${
                i === 0 ? "border-link text-ink" : "border-transparent text-muted hover:border-link/50 hover:text-ink"
              }`}
            >
              {t(tab.label)}
            </a>
          ))}
        </div>
      </nav>

      <Page>
        <div className="mx-auto max-w-3xl">
          {/* Cloned activity card — icon rows with duration + Start */}
          <div className="space-y-2 rounded-xl border border-line bg-panel p-2 sm:p-2.5">
            {activities.map((a) => (
              <a key={a.id} href={`#${a.id}`} className="group flex items-center gap-4 rounded-lg bg-white px-4 py-3.5 shadow-sm transition hover:shadow-md">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-link/40 text-link transition group-hover:border-link group-hover:bg-info-soft">
                  {a.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{t(a.title)}</span>
                  <span className="block truncate text-[12.5px] text-muted">{t(a.meta)}</span>
                </span>
                <span className="hidden shrink-0 text-[12.5px] font-semibold text-muted sm:block">
                  {t({ ar: `${a.minutes} دقائق`, en: `${a.minutes} minutes`, fr: `${a.minutes} minutes` })}
                </span>
                <span className="shrink-0 rounded-md bg-link px-4 py-2 text-[13px] font-bold text-white transition group-hover:bg-link-hover">
                  {t({ ar: "ابدأ", en: "Start", fr: "Démarrer" })}
                </span>
              </a>
            ))}
          </div>

          <div className="mt-10 space-y-10">
            {/* Core lesson */}
            <div id="core" className="scroll-mt-6 space-y-10">
              <Section title={t({ ar: "أهداف التعلّم", en: "Learning objectives", fr: "Objectifs d'apprentissage" })}>
                <p className="mb-3 text-sm text-muted">
                  {t({ ar: "في نهاية هذه الوحدة ستستطيع:", en: "By the end of this unit you can:", fr: "À la fin de cette unité, vous pouvez :" })}
                </p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {unit.objectives.map((o) => (
                    <li key={o} className="flex items-start gap-2.5 rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm" lang="en">
                      <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-sun" />
                      {o}
                    </li>
                  ))}
                </ul>
              </Section>

              {unit.expressions.length > 0 && (
                <Section title={t({ ar: "عبارات مفيدة", en: "Useful expressions", fr: "Expressions utiles" })}>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {unit.expressions.map((e) => (
                      <li key={e} className="rounded-lg border border-line bg-sun-soft px-3.5 py-2.5 text-sm italic" lang="en">
                        {e}
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {unit.tasksMd && (
                <Section
                  title={t({ ar: "المهام", en: "Tasks", fr: "Tâches" })}
                  description={t({
                    ar: "تدريبات متدرجة من الأسهل (A) إلى الأصعب (C).",
                    en: "Graded practice from easiest (A) to most challenging (C).",
                    fr: "Exercices gradués du plus facile (A) au plus difficile (C).",
                  })}
                >
                  <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
                    <Markdown source={unit.tasksMd} />
                  </div>
                </Section>
              )}

              {unit.miniProject && (
                <Callout tone="note" title={`${t({ ar: "مشروع صغير", en: "Mini project", fr: "Mini-projet" })}: ${unit.miniProject.title}`}>
                  <p className="mt-1 text-sm leading-relaxed" lang="en">{unit.miniProject.body}</p>
                </Callout>
              )}

              {unit.selfCheck.length > 0 && (
                <Section title={t({ ar: "التحقق الذاتي", en: "Self-check", fr: "Auto-évaluation" })}>
                  <ul className="space-y-2">
                    {unit.selfCheck.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 text-sm" lang="en">
                        <span aria-hidden className="mt-1 size-3.5 shrink-0 rounded-sm border-2 border-ink bg-sun" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {unit.answerKeyMd && (
                <details className="group rounded-xl border border-line bg-white">
                  <summary className="cursor-pointer select-none px-5 py-4 text-sm font-bold text-ink group-open:border-b group-open:border-line">
                    {t({ ar: "مفتاح الإجابات (للمعلّم)", en: "Answer key (for teachers)", fr: "Corrigé (pour l'enseignant)" })}
                  </summary>
                  <div className="p-5 sm:p-6">
                    <Markdown source={unit.answerKeyMd} />
                  </div>
                </details>
              )}
            </div>

            {/* Pronunciation — speech engine practice */}
            <section id="pronunciation" className="scroll-mt-6">
              <Section
                title={t({ ar: "تدريب النطق", en: "Pronunciation practice", fr: "Prononciation" })}
                description={t({
                  ar: "استمع ثم قل العبارة — يقارن محرك الكلام نطقك بالعبارة ويعطيك نتيجة.",
                  en: "Listen, then say the phrase — the speech engine scores your attempt.",
                  fr: "Écoutez puis répétez — le moteur vocal note votre essai.",
                })}
              >
                <PronunciationTrainer phrases={practicePhrases} />
              </Section>
            </section>

            {/* Vocabulary */}
            {unit.vocabulary.length > 0 && (
              <section id="vocabulary" className="scroll-mt-6">
                <Section title={t({ ar: "المفردات الأساسية", en: "Key vocabulary", fr: "Vocabulaire clé" })}>
                  <div className="overflow-x-auto rounded-xl border border-line bg-white">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-ink text-sun">
                          <th className="px-4 py-2.5 text-start font-bold">{t({ ar: "الكلمة", en: "Word / phrase", fr: "Mot / expression" })}</th>
                          <th className="px-4 py-2.5 text-start font-bold">{t({ ar: "المعنى / الاستعمال", en: "Meaning / use", fr: "Sens / usage" })}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {unit.vocabulary.map((v, i) => (
                          <tr key={i} className={i % 2 ? "bg-panel" : ""}>
                            <td className="border-t border-rule px-4 py-2.5 font-medium" lang="en">{v.term}</td>
                            <td className="border-t border-rule px-4 py-2.5 text-muted" lang="en">{v.meaning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Section>
              </section>
            )}

            {/* Grammar */}
            {unit.grammarMd && (
              <section id="grammar" className="scroll-mt-6">
                <Section title={unit.grammarTitle ?? t({ ar: "القاعدة", en: "Grammar focus", fr: "Point de grammaire" })}>
                  <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
                    <Markdown source={unit.grammarMd} />
                  </div>
                </Section>
              </section>
            )}

            {/* Companion skill activities */}
            <section id="activities" className="scroll-mt-6">
              <Section
                title={t({ ar: "أنشطة المهارات المصاحبة", en: "Companion skill activities", fr: "Activités de compétences" })}
                description={t({
                  ar: "أنشطة إضافية لهذه الوحدة: تحدث، استماع ونطق، قراءة وكتابة، وألعاب جماعية.",
                  en: "Extra activities for this unit: speaking, listening & pronunciation, reading & writing, and group games.",
                  fr: "Activités supplémentaires : oral, écoute & prononciation, lecture & écriture, jeux de groupe.",
                })}
              >
                <div className="space-y-3">
                  {COMPANION_ORDER.map((kind) => {
                    const comp = unit.companions[kind];
                    if (!comp) return null;
                    return (
                      <details key={kind} className="group rounded-xl border border-line bg-white">
                        <summary className="flex cursor-pointer select-none items-center gap-3 px-5 py-4 group-open:border-b group-open:border-line">
                          <Badge tone="accent">{t(COMPANION_LABELS[kind])}</Badge>
                          <span className="text-sm font-bold text-ink" lang="en">{comp.title}</span>
                        </summary>
                        <div className="p-5 sm:p-6">
                          <Markdown source={comp.md} />
                        </div>
                      </details>
                    );
                  })}
                </div>
              </Section>
            </section>

            {/* Unit switcher — replaces the old side map */}
            <nav aria-label={t({ ar: "كل الوحدات", en: "All units", fr: "Toutes les unités" })} className="border-t border-rule pt-5">
              <p className="text-[12px] font-bold uppercase tracking-widest text-muted">{t({ ar: "كل الوحدات", en: "All units", fr: "Toutes les unités" })}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {courseUnits.map((u) => (
                  <Link
                    key={u.slug}
                    href={`/course/${u.slug}`}
                    aria-current={u.slug === unit.slug ? "page" : undefined}
                    title={u.title}
                    className={`grid size-9 place-items-center rounded-lg border text-[13px] font-bold transition ${
                      u.slug === unit.slug ? "border-ink bg-ink text-sun" : "border-line bg-white text-text hover:border-ink hover:text-ink"
                    }`}
                  >
                    {u.n}
                  </Link>
                ))}
              </div>
            </nav>

            {/* Prev / next */}
            <nav className="flex items-center justify-between border-t border-rule pt-5 text-sm">
              {prev ? (
                <Link href={`/course/${prev.slug}`} className="font-semibold text-link hover:underline">
                  ← {t({ ar: "الوحدة السابقة", en: "Previous unit", fr: "Unité précédente" })}: <span lang="en">{prev.title}</span>
                </Link>
              ) : <span />}
              {next && (
                <Link href={`/course/${next.slug}`} className="font-semibold text-link hover:underline">
                  {t({ ar: "الوحدة التالية", en: "Next unit", fr: "Unité suivante" })}: <span lang="en">{next.title}</span> →
                </Link>
              )}
            </nav>
          </div>
        </div>
      </Page>
    </>
  );
}
