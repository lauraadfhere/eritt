import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, DataTable, Page, PageHeader, ProgressBar, StatGrid } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { levels, progress } from "@/lib/content/learn";
import { readProfile } from "@/lib/learner/profile";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/progress">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "تقدّمي", en: "My progress" })} · I love English` };
}

export default async function ProgressPage({ params }: PageProps<"/[locale]/progress">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const profile = await readProfile();
  const maxLessons = Math.max(...progress.weeks.map((week) => week.lessons));

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "تقدّمي بالأرقام", en: "My progress in numbers" })}
        title={t({ ar: "تقدّمي", en: "My progress" })}
        subtitle={t({
          ar: "ما أنجزته، ودرجاتك في التمارين، والمستوى الذي وصلت إليه.",
          en: "What you have finished, your exercise scores, and the level you reached.",
        })}
      >
        <ButtonLink href="/path" variant="secondary">
          {t({ ar: "متابعة المسار", en: "Continue the path" })}
        </ButtonLink>
        <ButtonLink href="/certificates" variant="ghost">
          {t({ ar: "الشهادات", en: "Certificates" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <StatGrid
          items={progress.stats.map((stat) => ({
            label: t(stat.label),
            value: stat.value,
            note: stat.note ? t(stat.note) : undefined,
          }))}
        />

        <section className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-primary-dark">
              {t({ ar: "دروس كل أسبوع", en: "Lessons each week" })}
            </h2>
            <ul className="mt-4 space-y-4">
              {progress.weeks.map((week) => (
                <li key={week.week.en}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-semibold">{t(week.week)}</span>
                    <span className="text-xs text-muted">
                      {week.lessons} {t({ ar: "دروس", en: "lessons" })}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-line">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.round((week.lessons / maxLessons) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-primary-dark">
              {t({ ar: "التقدّم نحو المستويات", en: "Progress towards levels" })}
            </h2>
            <div className="mt-4 space-y-4">
              {levels.map((level) => {
                const total = level.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
                const done = level.units.reduce(
                  (sum, unit) => sum + unit.lessons.filter((lesson) => lesson.done).length,
                  0,
                );
                return (
                  <div key={level.level}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold">
                        {level.level} · {t(level.name)}
                      </span>
                      <span className="text-xs text-muted">
                        {done} / {total}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar value={Math.round((done / Math.max(total, 1)) * 100)} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">
            {t({ ar: "درجات آخر التمارين", en: "Latest exercise scores" })}
          </h2>
          <div className="mt-4">
            <DataTable
              columns={[
                t({ ar: "الدرس", en: "Lesson" }),
                t({ ar: "الدرجة", en: "Score" }),
                t({ ar: "الحالة", en: "Status" }),
              ]}
              rows={progress.scores.map((entry) => [
                t(entry.lesson),
                <div key={entry.lesson.en} className="w-40">
                  <ProgressBar value={entry.score} />
                </div>,
                <span key={`${entry.lesson.en}-v`} className="font-semibold">
                  {entry.score}%
                </span>,
              ])}
            />
          </div>
        </section>

        {profile.level && (
          <p className="text-sm text-muted">
            {t({ ar: "مستواك المسجل في ملفك:", en: "The level recorded in your profile:" })}{" "}
            <strong className="text-primary-dark">{profile.level}</strong>
          </p>
        )}
      </Page>
    </>
  );
}
