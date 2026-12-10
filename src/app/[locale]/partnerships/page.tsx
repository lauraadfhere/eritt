import type { Metadata } from "next";
import { Handshake } from "lucide-react";
import { ButtonLink, Callout, Card, CardGrid, Page, Section } from "@/components/ui";
import { MarketingHero } from "@/components/shell/MarketingHero";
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

  return (
    <>
      <MarketingHero
        title={t(partnerships.title)}
        subtitle={t(partnerships.subtitle)}
        chips={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-ink/10">
            <Handshake className="size-4" aria-hidden />
            {t({ ar: "للمدارس والمؤسسات", en: "For schools and organisations", fr: "Écoles et organisations" })}
          </span>
        }
      >
        <a
          href="#partner-form"
          className="inline-flex items-center gap-2 rounded-md bg-ink px-6 py-3 font-sans text-[15px] font-bold uppercase tracking-wide text-sun shadow-[0_6px_16px_-6px_rgba(20,20,20,0.35)] transition hover:bg-[#2a2a2a]"
        >
          {t({ ar: "تواصل معنا", en: "Talk to us" })}
        </a>
        <ButtonLink href="/contact" variant="secondary">
          {t({ ar: "صفحة الاتصال", en: "Contact page" })}
        </ButtonLink>
      </MarketingHero>

      <Page>
        {/* Photo band — real classrooms, real rollout */}
        <section className="relative mb-10 overflow-hidden rounded-2xl border border-ink/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/partner-classroom.jpg"
            alt={t({ ar: "متعلّم يبتسم في قاعة تدريب", en: "A smiling learner in a training room", fr: "Un apprenant souriant en salle de formation" })}
            loading="lazy"
            className="h-64 w-full object-cover sm:h-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sun">
                {t({ ar: "للمدارس والمؤسسات", en: "For schools & institutions", fr: "Écoles & institutions" })}
              </p>
              <p className="mt-1.5 font-display text-lg font-bold leading-snug text-white sm:text-2xl">
                {t({ ar: "قاعات حقيقية، وتقدّم قابل للقياس.", en: "Real classrooms, measurable progress.", fr: "De vraies salles, des progrès mesurables." })}
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-sun px-4 py-2 text-[12px] font-bold text-ink">
              {t({ ar: "تجربة صف واحد أولاً", en: "Pilot with one class first", fr: "Pilote avec une classe" })}
            </span>
          </div>
        </section>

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
