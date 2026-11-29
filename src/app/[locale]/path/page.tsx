import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader, ProgressBar } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { levels } from "@/lib/content/learn";
import { readProfile } from "@/lib/learner/profile";
import { localize } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/path">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "مسار التعلم", en: "Learning path" })} · I love English` };
}

export default async function PathPage({ params }: PageProps<"/[locale]/path">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const profile = await readProfile();

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "من السهل إلى الأصعب", en: "From easy to harder" })}
        title={t({ ar: "مسار التعلم", en: "Learning path" })}
        subtitle={t({
          ar: "ثلاثة مستويات، كل مستوى وحدات قصيرة تنتهي بتمرين. لا تنتقل إلى الأصعب قبل أن تثبت ما قبله.",
          en: "Three levels, each made of short units that end with practice. You move to harder material once the step before it is solid.",
        })}
      >
        <ButtonLink href="/setup/placement" variant="secondary">
          {t({ ar: "إعادة تحديد المستوى", en: "Retake placement" })}
        </ButtonLink>
        <ButtonLink href="/progress" variant="ghost">
          {t({ ar: "تقدّمي بالأرقام", en: "My numbers" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        {profile.level && (
          <Callout tone="info">
            {t({ ar: "مستواك المقترح من الاختبار:", en: "Your suggested level from the test:" })}{" "}
            <strong>{profile.level}</strong>
          </Callout>
        )}

        <div className="space-y-8">
          {levels.map((level) => {
            const total = level.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
            const done = level.units.reduce(
              (sum, unit) => sum + unit.lessons.filter((lesson) => lesson.done).length,
              0,
            );
            return (
              <section key={level.level} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-teal">
                      {level.level}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-primary-dark">{t(level.name)}</h2>
                  </div>
                  <p className="text-sm text-muted">
                    {done} / {total} {t({ ar: "درساً", en: "lessons" })}
                  </p>
                </div>
                <div className="mt-4 max-w-md">
                  <ProgressBar value={Math.round((done / total) * 100)} />
                </div>

                <div className="mt-6 space-y-5">
                  {level.units.map((unit) => (
                    <div key={unit.title.en}>
                      <h3 className="text-sm font-bold text-primary-dark">{t(unit.title)}</h3>
                      <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
                        {unit.lessons.map((lesson) => (
                          <li
                            key={lesson.slug}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                aria-hidden
                                className={`inline-flex size-5 items-center justify-center rounded-full text-xs ${
                                  lesson.done ? "bg-green-light text-green" : "bg-panel text-muted"
                                }`}
                              >
                                {lesson.done ? "✓" : "•"}
                              </span>
                              {t(lesson.title)}
                            </span>
                            <span className="flex items-center gap-3 text-xs text-muted">
                              <span>
                                {lesson.minutes} {t({ ar: "دقيقة", en: "min" })}
                              </span>
                              <ButtonLink href={`/lessons/${lesson.slug}`} variant="ghost">
                                {lesson.done
                                  ? t({ ar: "مراجعة", en: "Review" })
                                  : t({ ar: "ابدأ", en: "Start" })}
                              </ButtonLink>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </Page>
    </>
  );
}
