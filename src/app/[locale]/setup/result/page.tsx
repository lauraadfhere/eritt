import type { Metadata } from "next";
import { ButtonLink, Callout, Card, Page, PageHeader, ProgressBar } from "@/components/ui";
import { levels, placement, type Level } from "@/lib/content/learn";
import { readProfile } from "@/lib/learner/profile";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/setup/result">): Promise<Metadata> {
  const { locale } = await params;
  const t = localize(locale);
  return { title: `${t(placement.resultTitle)} · I love English` };
}

const scoredLevels: Level[] = ["A1", "A2", "B1"];

export default async function PlacementResultPage({
  params,
  searchParams,
}: PageProps<"/[locale]/setup/result">) {
  const { locale } = await params;
  const query = await searchParams;
  const t = localize(locale);
  const profile = await readProfile();

  const queryLevel = typeof query.level === "string" ? query.level : undefined;
  const level: Level = scoredLevels.includes(queryLevel as Level)
    ? (queryLevel as Level)
    : (profile.level ?? "A1");
  const score =
    typeof query.score === "string" && /^[0-6]$/.test(query.score)
      ? Number(query.score)
      : (profile.score ?? 0);

  const path = levels.find((entry) => entry.level === level) ?? levels[0];
  const totalLessons = levels.reduce(
    (total, entry) => total + entry.units.reduce((sum, unit) => sum + unit.lessons.length, 0),
    0,
  );
  const doneLessons = levels.reduce(
    (total, entry) =>
      total +
      entry.units.reduce((sum, unit) => sum + unit.lessons.filter((lesson) => lesson.done).length, 0),
    0,
  );

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "إعادة الاختبار", en: "Retake the test" })}
        backHref="/setup/placement"
        eyebrow={t({ ar: "الخطوة ٢ من ٣ — النتيجة", en: "Step 2 of 3 — Result" })}
        title={t(placement.resultTitle)}
        subtitle={t({
          ar: "هذه نقطة بداية مقترحة، لا حكم نهائي. يمكنك البدء من مستوى أدنى أو أعلى إن شعرت أن النتيجة لا تناسبك.",
          en: "This is a suggested starting point, not a final judgement. You can start a level lower or higher if the result does not fit.",
        })}
      >
        <ButtonLink href="/setup/mode">{t({ ar: "اختر طريقة التعلم", en: "Choose a learning mode" })}</ButtonLink>
        <ButtonLink href="/path" variant="secondary">
          {t({ ar: "عرض المسار كاملاً", en: "See the full path" })}
        </ButtonLink>
      </PageHeader>

      <Page>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="sm:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t({ ar: "مستواك المقترح", en: "Suggested level" })}
            </p>
            <p className="mt-2 text-4xl font-bold text-primary-dark">{level}</p>
            <p className="mt-1 text-sm text-muted">{t(placement.levels[level])}</p>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t({ ar: "الإجابات الصحيحة", en: "Correct answers" })}
            </p>
            <p className="mt-2 text-2xl font-bold text-primary-dark">{score} / 6</p>
            <div className="mt-3">
              <ProgressBar value={Math.round((score / 6) * 100)} />
            </div>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              {t({ ar: "تقدّمك العام", en: "Overall progress" })}
            </p>
            <p className="mt-2 text-2xl font-bold text-primary-dark">
              {doneLessons} / {totalLessons}
            </p>
            <div className="mt-3">
              <ProgressBar value={Math.round((doneLessons / totalLessons) * 100)} />
            </div>
          </Card>
        </div>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">{t(placement.recommended)}</h2>
          <p className="mt-2 text-sm text-muted">
            {t({
              ar: "تبدأ من أول وحدة غير مكتملة في هذا المستوى، ثم تنتقل تدريجياً إلى الأصعب.",
              en: "You start at the first incomplete unit in this level, then move gradually to harder material.",
            })}
          </p>
          <div className="mt-5 space-y-4">
            {path.units.map((unit) => (
              <div key={unit.title.en} className="rounded-2xl border border-line p-5">
                <h3 className="text-sm font-bold text-primary-dark">{t(unit.title)}</h3>
                <ul className="mt-3 space-y-2">
                  {unit.lessons.map((lesson) => (
                    <li key={lesson.slug} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                      <span>
                        {lesson.done ? "✓ " : "• "}
                        {t(lesson.title)}
                      </span>
                      <span className="text-xs text-muted">
                        {lesson.minutes} {t({ ar: "دقيقة", en: "min" })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <Callout tone="info">
          {t({
            ar: "النتيجة محفوظة في ملفك المؤقت على هذا الجهاز. بعد ربط الحسابات ستُحفظ في قاعدة البيانات مع بقية تقدّمك.",
            en: "The result is saved in your temporary profile on this device. Once accounts are connected it will be stored with the rest of your progress.",
          })}
        </Callout>
      </Page>
    </>
  );
}
