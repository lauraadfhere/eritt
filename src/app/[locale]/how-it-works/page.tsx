import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Card, CardGrid, Page, PageHeader, Section } from "@/components/ui";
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
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={tr({ ar: "المنصة", en: "The platform" })}
        title={tr(howItWorks.title)}
        subtitle={tr(howItWorks.subtitle)}
      >
        <ButtonLink href="/register">{tr({ ar: "أنشئ حساباً", en: "Create an account" })}</ButtonLink>
        <ButtonLink href="/setup/placement" variant="secondary">
          {tr({ ar: "جرّب اختبار المستوى", en: "Try the placement test" })}
        </ButtonLink>
      </PageHeader>

      <Page>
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
