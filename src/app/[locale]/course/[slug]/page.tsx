import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Badge, Breadcrumbs, Page, Section, Callout } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { Markdown } from "@/components/learn/Markdown";
import { COMPANION_LABELS, courseUnits, getUnit, unitByN, type CourseCompanionKind } from "@/lib/course";
import { localize } from "@/lib/content/types";

export function generateStaticParams() {
  return courseUnits.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/course/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const unit = getUnit(slug);
  return { title: unit ? `Unit ${unit.n} — ${unit.title}` : "Unit" };
}

const COMPANION_ORDER: CourseCompanionKind[] = ["speaking", "listening", "reading", "games"];

export default async function CourseUnitPage({ params }: PageProps<"/[locale]/course/[slug]">) {
  const { locale, slug } = await params;
  const t = localize(locale);
  const unit = getUnit(slug);
  if (!unit) notFound();

  const prev = unitByN(unit.n - 1);
  const next = unitByN(unit.n + 1);

  return (
    <>
      <HeroBanner
        title={`Unit ${unit.n} — ${unit.title}`}
        description={t({
          ar: `${unit.grammar} · ${unit.speakingFocus} · المستوى ${unit.cefr}`,
          en: `${unit.grammar} · Speaking: ${unit.speakingFocus} · Level ${unit.cefr}`,
          fr: `${unit.grammar} · Oral : ${unit.speakingFocus} · Niveau ${unit.cefr}`,
        })}
      />
      <Breadcrumbs
        items={[
          { label: t({ ar: "الرئيسية", en: "Home", fr: "Accueil" }), href: "/" },
          { label: t({ ar: "المنهج", en: "Course", fr: "Cours" }), href: "/course" },
          { label: `Unit ${unit.n}` },
        ]}
      />
      <Page>
        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Unit map */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <h2 className="text-[13px] font-semibold text-muted">{t({ ar: "الوحدات", en: "Units", fr: "Unités" })}</h2>
            <ol className="mt-2 space-y-1 text-[14px]">
              {courseUnits.map((u) => (
                <li key={u.slug}>
                  <Link
                    href={`/course/${u.slug}`}
                    aria-current={u.slug === unit.slug ? "page" : undefined}
                    className={u.slug === unit.slug ? "font-bold text-ink" : "text-link hover:underline"}
                  >
                    <span className="me-1.5 inline-block w-6 font-semibold text-muted" dir="ltr">{u.n}</span>
                    <span lang="en">{u.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </aside>

          <div className="min-w-0 space-y-10">
            {/* Objectives */}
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

            {/* Vocabulary */}
            {unit.vocabulary.length > 0 && (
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
            )}

            {/* Grammar */}
            {unit.grammarMd && (
              <Section title={unit.grammarTitle ?? t({ ar: "القاعدة", en: "Grammar focus", fr: "Point de grammaire" })}>
                <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
                  <Markdown source={unit.grammarMd} />
                </div>
              </Section>
            )}

            {/* Expressions */}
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

            {/* Tasks */}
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

            {/* Mini project */}
            {unit.miniProject && (
              <Callout tone="note" title={`${t({ ar: "مشروع صغير", en: "Mini project", fr: "Mini-projet" })}: ${unit.miniProject.title}`}>
                <p className="mt-1 text-sm leading-relaxed" lang="en">{unit.miniProject.body}</p>
              </Callout>
            )}

            {/* Self-check */}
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

            {/* Answer key */}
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

            {/* Companion skill activities */}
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
