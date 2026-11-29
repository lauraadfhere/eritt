import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ButtonLink, Callout, DataTable, Page, PageHeader, ProgressBar } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { lessons, levels } from "@/lib/content/learn";
import { localize, pick } from "@/lib/content/types";

function findSummary(slug: string) {
  for (const level of levels) {
    for (const unit of level.units) {
      const lesson = unit.lessons.find((entry) => entry.slug === slug);
      if (lesson) return { level: level.level, unit, lesson };
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/lessons/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const lesson = lessons[slug];
  const title = lesson ? pick(locale, lesson.title) : findSummary(slug) ? pick(locale, findSummary(slug)!.lesson.title) : slug;
  return { title: `${title} · I love English` };
}

export default async function LessonPage({
  params,
}: PageProps<"/[locale]/lessons/[slug]">) {
  const { locale, slug } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const lesson = lessons[slug];
  const summary = findSummary(slug);

  if (!lesson) {
    return (
      <>
        <PageHeader
          backLabel={t({ ar: "مسار التعلم", en: "Learning path" })}
          backHref="/path"
          eyebrow={summary ? `${summary.level} · ${t(summary.unit.title)}` : undefined}
          title={summary ? t(summary.lesson.title) : slug}
          subtitle={t({
            ar: "شرح هذا الدرس قيد الإعداد في هذه النسخة التجريبية، لكن يمكنك التدرب على قواعد المستوى الآن.",
            en: "The full explanation for this lesson is being prepared in this demo, but you can practise the level's grammar now.",
          })}
        />
        <LearnNav />
        <Page>
          <Callout tone="info">
            {t({
              ar: "ثلاثة دروس مكتملة في النسخة التجريبية: «مرحباً، اسمي…»، «في السوق»، «زيارة إلى القصبة».",
              en: "Three lessons are complete in this demo: “Hello, my name is…”, “At the market” and “A visit to the Casbah”.",
            })}
          </Callout>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/practice">{t({ ar: "تمارين المستوى", en: "Level practice" })}</ButtonLink>
            <ButtonLink href="/path" variant="secondary">
              {t({ ar: "العودة إلى المسار", en: "Back to the path" })}
            </ButtonLink>
          </div>
        </Page>
      </>
    );
  }

  const practiceResult = lesson.practice.options[lesson.practice.answer];

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "مسار التعلم", en: "Learning path" })}
        backHref="/path"
        eyebrow={`${lesson.level}${summary ? ` · ${t(summary.unit.title)}` : ""}`}
        title={t(lesson.title)}
        subtitle={t({
          ar: "درس قصير: اقرأ الشرح، ثم الأمثلة من الحياة الجزائرية، ثم جرّب التمرين.",
          en: "A short lesson: read the explanation, then examples from Algerian life, then try the exercise.",
        })}
      >
        <ButtonLink href="#practice">{t({ ar: "إلى التمرين", en: "Go to the exercise" })}</ButtonLink>
        <ButtonLink href="/practice" variant="secondary">
          {t({ ar: "تمارين إضافية", en: "More exercises" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold text-primary-dark">
                {t({ ar: "ماذا ستتعلم", en: "What you will learn" })}
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {lesson.objectives.map((objective) => (
                  <li key={objective.en} className="flex gap-2">
                    <span aria-hidden className="text-teal">✓</span>
                    <span>{t(objective)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-5">
              <h2 className="text-xl font-bold text-primary-dark">{t({ ar: "الشرح", en: "Explanation" })}</h2>
              {lesson.explanation.map((block) => (
                <article key={block.heading.en} className="rounded-2xl border border-line p-5">
                  <h3 className="font-bold text-primary-dark">{t(block.heading)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t(block.body)}</p>
                </article>
              ))}
            </section>

            <section>
              <h2 className="text-xl font-bold text-primary-dark">
                {t({ ar: "جمل من الحياة اليومية", en: "Sentences from daily life" })}
              </h2>
              <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
                {lesson.phrases.map((phrase) => (
                  <li key={phrase.en} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between">
                    <span className="font-semibold" dir="ltr">{phrase.en}</span>
                    <span className="text-xs text-muted">{t(phrase.note)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section id="practice" className="scroll-mt-24 rounded-2xl border border-primary/20 bg-primary-light p-5">
              <h2 className="text-xl font-bold text-primary-dark">
                {t({ ar: "تمرين الدرس", en: "Lesson exercise" })}
              </h2>
              <p className="mt-2 text-sm">{t(lesson.practice.question)}</p>
              <ol className="mt-3 space-y-2 text-sm" dir="ltr">
                {lesson.practice.options.map((option, index) => (
                  <li key={option} className="rounded-lg border border-line bg-white px-3 py-2">
                    {String.fromCharCode(65 + index)}. {option}
                  </li>
                ))}
              </ol>
              <details className="mt-4 rounded-lg bg-white p-3 text-sm">
                <summary className="cursor-pointer font-bold text-primary-dark">
                  {t({ ar: "اعرض الإجابة والشرح", en: "Show the answer and explanation" })}
                </summary>
                <p className="mt-2">
                  {t({ ar: "الإجابة الصحيحة:", en: "Correct answer:" })}{" "}
                  <strong dir="ltr">{practiceResult}</strong>
                </p>
                <p className="mt-1 text-muted">
                  {t({
                    ar: "قارن اختيارك بالجملة الصحيحة، ولاحظ موضع الفعل أو الكلمة المفقودة. أعد التمرين مرة أخرى دون النظر.",
                    en: "Compare your choice with the correct sentence and notice the verb or missing word. Then repeat it without looking.",
                  })}
                </p>
              </details>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-line p-5">
              <h2 className="text-sm font-bold text-primary-dark">
                {t({ ar: "مفردات الدرس", en: "Lesson vocabulary" })}
              </h2>
              <div className="mt-3" dir="ltr">
                <DataTable
                  columns={[locale === "en" ? "Word" : "الكلمة", locale === "en" ? "Meaning" : "المعنى"]}
                  rows={lesson.vocabulary.map((word) => [word.en, word.ar])}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-line p-5">
              <h2 className="text-sm font-bold text-primary-dark">
                {t({ ar: "تقدّمك في المستوى", en: "Progress in this level" })}
              </h2>
              <div className="mt-3">
                <ProgressBar value={lesson.level === "A1" ? 40 : lesson.level === "A2" ? 20 : 10} />
              </div>
              <div className="mt-4">
                <ButtonLink href="/progress" variant="ghost">
                  {t({ ar: "تفاصيل التقدّم", en: "Progress details" })}
                </ButtonLink>
              </div>
            </section>

            <Callout tone="warn" title={t({ ar: "لاحظت خطأ؟", en: "Spotted a mistake?" })}>
              {t({
                ar: "أبلغنا باسم الدرس ورقم السؤال، وسيراجع المختصون المحتوى.",
                en: "Tell us the lesson name and question number, and a specialist will review the content.",
              })}
              <div className="mt-3">
                <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">
                  {t({ ar: "أبلغ عن خطأ", en: "Report it" })}
                </Link>
              </div>
            </Callout>
          </aside>
        </div>
      </Page>
    </>
  );
}
