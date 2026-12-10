import type { Metadata } from "next";
import { Callout, Card, CardGrid, Page, Section } from "@/components/ui";
import { HeroArt } from "@/components/shell/HeroBanner";
import { InkSplash } from "@/components/shell/MarketingHero";
import { Link } from "@/i18n/navigation";
import { howItWorks } from "@/lib/content/public";
import { pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/how-it-works">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, howItWorks.title)} · I love English` };
}

export default async function HowItWorksPage({
  params,
}: PageProps<"/[locale]/how-it-works">) {
  const { locale } = await params;
  const tr = (value: Parameters<typeof pick>[1]) => pick(locale, value);

  return (
    <>
      {/* Centered sun hero — same treatment as the home hero */}
      <section className="relative overflow-hidden bg-sun text-ink">
        <InkSplash className="pointer-events-none absolute -start-10 top-8 w-48 -rotate-6 text-ink/10" />
        <InkSplash className="pointer-events-none absolute -end-8 bottom-6 w-56 rotate-[170deg] text-ink/10" />
        <HeroArt />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-10 text-center sm:py-14">
          <h1 className="font-display text-balance text-[2rem] font-medium leading-[1.12] tracking-tight sm:text-[2.6rem]">
            {tr(howItWorks.title)}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[0.95rem] leading-relaxed text-ink/75 sm:text-lg">
            {tr(howItWorks.subtitle)}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-md bg-ink px-6 py-3 font-sans text-[15px] font-bold uppercase tracking-wide text-sun shadow-[0_6px_16px_-6px_rgba(20,20,20,0.35)] transition hover:bg-[#2a2a2a]"
            >
              {tr({ ar: "أنشئ حساباً", en: "Create an account", fr: "Créer un compte" })}
            </Link>
            <Link
              href="/setup/placement"
              className="inline-flex items-center gap-2 border-b-2 border-ink/40 pb-1 font-sans text-[15px] font-bold text-ink transition-colors hover:border-ink"
            >
              {tr({ ar: "جرّب اختبار المستوى", en: "Try the placement test", fr: "Essayer le test" })}
            </Link>
          </div>
        </div>
      </section>

      <Page>
        {/* Community photo band — learners who made the journey */}
        <section className="relative mb-10 overflow-hidden rounded-2xl border border-ink/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/community-students.jpg"
            alt={tr({ ar: "مجموعة متعلمين مبتسمين", en: "A group of smiling learners", fr: "Un groupe d'apprenants souriants" })}
            loading="lazy"
            className="h-64 w-full object-cover sm:h-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sun">
              {tr({ ar: "مجتمع المتعلمين", en: "The learner community", fr: "La communauté" })}
            </p>
            <p className="mt-1.5 max-w-lg font-display text-lg font-bold leading-snug text-white sm:text-2xl">
              {tr({ ar: "آلاف المتعلمين سلكوا نفس الرحلة — خطوة بخطوة.", en: "Thousands of learners walked this same journey — step by step.", fr: "Des milliers d'apprenants ont suivi ce parcours — pas à pas." })}
            </p>
          </div>
        </section>

        <Section title={tr(howItWorks.journeyTitle)}>
          <ol className="grid gap-3 sm:grid-cols-2">
            {howItWorks.journey.map((step, index) => (
              <li
                key={step.en}
                className="rise-in flex gap-3 rounded-xl border border-line p-4 text-sm transition duration-200 hover:-translate-y-0.5 hover:border-link/40 hover:shadow-[0_10px_24px_-14px_rgba(20,20,20,0.25)]"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal/10 text-xs font-bold text-teal">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{tr(step)}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section title={tr(howItWorks.modesTitle)} description={tr(howItWorks.modesIntro)}>
          <CardGrid cols={4}>
            {howItWorks.modes.map((mode) => (
              <Card key={mode.slug}>
                <h3 className="font-bold text-primary-dark">{tr(mode.name)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{tr(mode.body)}</p>
              </Card>
            ))}
          </CardGrid>
        </Section>

        <Section title={tr(howItWorks.agesTitle)} description={tr(howItWorks.agesIntro)}>
          <CardGrid cols={4}>
            {howItWorks.ages.map((age) => (
              <Card key={age.name.en}>
                <h3 className="font-bold text-primary-dark">{tr(age.name)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{tr(age.body)}</p>
                {age.consent && (
                  <p className="mt-3 text-xs font-semibold text-primary">
                    {tr({ ar: "بموافقة ولي الأمر", en: "With parental consent" })}
                  </p>
                )}
              </Card>
            ))}
          </CardGrid>
        </Section>

        <Callout tone="info">{tr(howItWorks.note)}</Callout>
      </Page>
    </>
  );
}
