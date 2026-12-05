import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Card, CardGrid, Page, PageHeader, Section } from "@/components/ui";
import { TicketForm } from "@/components/forms/TicketForm";
import { contact, partnerships } from "@/lib/content/public";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/partnerships">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, partnerships.title)} · I love English` };
}

export default async function PartnershipsPage({
  params,
  searchParams,
}: PageProps<"/[locale]/partnerships">) {
  const { locale } = await params;
  const { sent } = await searchParams;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "شراكات", en: "Partnerships" })}
        title={t(partnerships.title)}
        subtitle={t(partnerships.subtitle)}
      >
        <ButtonLink href="#partner-form">{t({ ar: "تواصل معنا", en: "Talk to us" })}</ButtonLink>
        <ButtonLink href="/contact" variant="secondary">
          {t({ ar: "صفحة الاتصال", en: "Contact page" })}
        </ButtonLink>
      </PageHeader>

      <Page>
        <Section title={t({ ar: "أنواع الشراكات", en: "Types of partnership" })}>
          <CardGrid cols={2}>
            {partnerships.kinds.map((kind) => (
              <Card key={kind.name.en}>
                <h3 className="font-bold text-primary-dark">{t(kind.name)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{t(kind.body)}</p>
              </Card>
            ))}
          </CardGrid>
        </Section>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <Section title={t(partnerships.offersTitle)}>
            <ul className="space-y-3">
              {partnerships.offers.map((offer) => (
                <li key={offer.en} className="flex gap-3 rounded-xl border border-line p-4 text-sm">
                  <span aria-hidden className="text-teal">✓</span>
                  <span>{t(offer)}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t({ ar: "قبل الإعلان", en: "Before announcing" })}>
            <Callout tone="warn">{t(partnerships.note)}</Callout>
            <div className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
              <p>
                {t({
                  ar: "نبدأ باجتماع قصير لفهم احتياج المؤسسة، ثم نرسل مقترحاً مكتوباً بالمحتوى والجدول والسعر.",
                  en: "We start with a short meeting to understand the organisation's need, then send a written proposal with content, schedule and price.",
                })}
              </p>
              <p>
                {t({
                  ar: "للمؤسسات التعليمية: يمكن تجربة صف واحد قبل التعميم.",
                  en: "For schools and universities: one class can try the platform before a wider rollout.",
                })}
              </p>
            </div>
          </Section>
        </div>

        <section id="partner-form" className="scroll-mt-24">
          <Section
            title={t({ ar: "نموذج تواصل للشركاء", en: "Partner contact form" })}
            description={t(contact.formIntro)}
          >
            <div className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
                <span dir="ltr" className="font-semibold text-foreground">{contact.email}</span>
                <span>{t(contact.hours)}</span>
              </div>
              <TicketForm
                locale={locale}
                back="/partnerships"
                defaultTopic="partnership"
                sent={sent === "1"}
              />
            </div>
          </Section>
        </section>
      </Page>
    </>
  );
}
