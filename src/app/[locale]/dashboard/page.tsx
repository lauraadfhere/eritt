import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Card, CardGrid, Page, PageHeader, ProgressBar, StatGrid } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { dashboard, progress } from "@/lib/content/learn";
import { readProfile } from "@/lib/learner/profile";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "لوحة المتعلم", en: "Learner dashboard" })} · I love English` };
}

export default async function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const profile = await readProfile();

  const greeting = profile.name
    ? `${t({ ar: "مرحباً بعودتك", en: "Welcome back" })}, ${profile.name}`
    : t(dashboard.greeting).replace(/[،,]\s*(أمينة|Amina)\s*$/, "");

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "مساحة المتعلم", en: "Learner area" })}
        title={greeting}
        subtitle={t({
          ar: "هذه لوحتك: الدرس الحالي، تقدّمك، وما يُستحسن أن تبدأ به اليوم.",
          en: "This is your dashboard: the current lesson, your progress, and what is best to start with today.",
        })}
      >
        <ButtonLink href="/lessons/train-to-oran">
          {t({ ar: "أكمل الدرس الحالي", en: "Continue the current lesson" })}
        </ButtonLink>
        <ButtonLink href="/path" variant="secondary">
          {t({ ar: "المسار الكامل", en: "Full path" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        {profile.age === "child" && !profile.consent && (
          <Callout tone="warn" title={t({ ar: "بانتظار موافقة ولي الأمر", en: "Waiting for guardian consent" })}>
            {t({
              ar: "ابدأ الدروس بعد أن يمنح ولي أمرك الموافقة.",
              en: "Start lessons once your guardian gives consent.",
            })}{" "}
            <ButtonLink href="/parental-consent" variant="ghost">
              {t({ ar: "صفحة الموافقة", en: "Consent page" })}
            </ButtonLink>
          </Callout>
        )}

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal/10 px-2.5 py-1 text-xs font-bold text-teal">
                {dashboard.currentLesson.level}
              </span>
              <span className="text-xs text-muted">{t(dashboard.currentLesson.unit)}</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-primary-dark">
              {t(dashboard.currentLesson.title)}
            </h2>
            <p className="mt-2 text-sm text-muted">{dashboard.week[locale === "en" ? "en" : "ar"]}</p>
            <div className="mt-5">
              <ProgressBar
                value={dashboard.currentLesson.progress}
                label={t({ ar: "تقدّم الدرس", en: "Lesson progress" })}
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <ButtonLink href="/lessons/train-to-oran">{t({ ar: "متابعة", en: "Continue" })}</ButtonLink>
              <ButtonLink href="/practice" variant="secondary">
                {t({ ar: "تمرين سريع", en: "Quick practice" })}
              </ButtonLink>
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-bold text-primary-dark">
              {t({ ar: "ملخص سريع", en: "At a glance" })}
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t({ ar: "المستوى", en: "Level" })}</dt>
                <dd className="font-bold">{profile.level ?? "A2"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t({ ar: "طريقة التعلم", en: "Learning mode" })}</dt>
                <dd className="font-bold">
                  {profile.mode
                    ? t({ ar: "مختارة", en: "Chosen" })
                    : t({ ar: "لم تُحدَّد", en: "Not set" })}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t({ ar: "الهدف", en: "Goal" })}</dt>
                <dd className="font-bold">
                  {profile.goal ? profile.goal : t({ ar: "غير محدد", en: "Not set" })}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/setup/mode" variant="secondary">
                {t({ ar: "تغيير الطريقة", en: "Change mode" })}
              </ButtonLink>
              <ButtonLink href="/profile" variant="ghost">
                {t({ ar: "الملف", en: "Profile" })}
              </ButtonLink>
            </div>
          </Card>
        </div>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">{t({ ar: "تقدّمك", en: "Your progress" })}</h2>
          <div className="mt-4">
            <StatGrid
              items={progress.stats.map((stat) => ({
                label: t(stat.label),
                value: stat.value,
                note: stat.note ? t(stat.note) : undefined,
              }))}
            />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">
            {t({ ar: "مقترحات لهذا الأسبوع", en: "Suggestions for this week" })}
          </h2>
          <div className="mt-4">
            <CardGrid cols={3}>
              {dashboard.recommendations.map((item) => (
                <Card key={item.title.en}>
                  <h3 className="font-bold text-primary-dark">{t(item.title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t(item.body)}</p>
                  <div className="mt-4">
                    <ButtonLink href={item.href} variant="secondary">
                      {t({ ar: "ابدأ", en: "Start" })}
                    </ButtonLink>
                  </div>
                </Card>
              ))}
            </CardGrid>
          </div>
        </section>
      </Page>
    </>
  );
}
