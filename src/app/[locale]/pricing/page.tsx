import type { Metadata } from "next";
import { Check, ClipboardList, Rocket, Sparkles, Sprout, Zap } from "lucide-react";
import { ButtonLink, Callout, Page } from "@/components/ui";
import { CurrencySwitcher } from "@/components/money/CurrencySwitcher";
import { InkSplash } from "@/components/shell/MarketingHero";
import { pricing } from "@/lib/content/public";
import { formatMoney } from "@/lib/money";
import { getCurrency } from "@/lib/money-server";
import { pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/pricing">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, pricing.title)} · I love English` };
}

const PLAN_ICONS = { trial: Sprout, basic: Zap, advanced: Rocket } as const;

export default async function PricingPage({ params }: PageProps<"/[locale]/pricing">) {
  const { locale } = await params;
  const tr = (value: Parameters<typeof pick>[1]) => pick(locale, value);
  const currency = await getCurrency();

  return (
    <>
      {/* Clean red hero flowing from the site header */}
      <section className="relative overflow-hidden bg-sun text-ink">
        <InkSplash className="pointer-events-none absolute -start-10 top-8 w-48 -rotate-6 text-ink/10" />
        <InkSplash className="pointer-events-none absolute -end-8 bottom-6 w-56 rotate-[170deg] text-ink/10" />
        <div className="relative mx-auto max-w-3xl px-6 pb-20 pt-9 text-center">
          <h1 className="font-hand text-[2.75rem] text-balance sm:text-[3.4rem]">{tr(pricing.title)}</h1>
          <p className="mx-auto mt-4 max-w-xl text-[0.95rem] leading-relaxed text-ink/75">{tr(pricing.subtitle)}</p>
          <div className="mt-6 flex justify-center">
            <CurrencySwitcher current={currency} label={tr({ ar: "العملة", en: "Currency", fr: "Devise" })} />
          </div>
        </div>
      </section>

      <Page>
        {/* Cards ride over the band edge */}
        <div className="relative z-10 -mt-14 grid gap-5 lg:grid-cols-3">
          {pricing.plans.map((plan) => {
            const Icon = PLAN_ICONS[plan.slug as keyof typeof PLAN_ICONS] ?? Sprout;
            const featured = !!plan.featured;
            return (
              <article
                key={plan.slug}
                className={`relative flex flex-col rounded-2xl border p-7 pt-8 transition duration-200 ${
                  featured
                    ? "border-ink bg-ink text-white shadow-[0_28px_60px_-24px_rgba(20,20,20,0.55)] lg:-translate-y-3"
                    : "border-line bg-white shadow-[0_16px_36px_-20px_rgba(20,20,20,0.25)]"
                }`}
              >
                {featured && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sun px-4 py-1.5 text-[11.5px] font-bold uppercase tracking-wide text-ink shadow-sm">
                    {tr({ ar: "الأكثر اختياراً", en: "Most popular", fr: "Le plus choisi" })}
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <span className={`grid size-11 place-items-center rounded-full ${featured ? "bg-sun text-ink" : "bg-panel text-ink"}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h2 className={`text-lg font-bold ${featured ? "text-white" : "text-ink"}`}>{tr(plan.name)}</h2>
                </div>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className={`font-display text-[2.6rem] font-bold leading-none ${featured ? "text-sun" : "text-ink"}`} dir="ltr">
                    {formatMoney(plan.priceDzd, currency, locale)}
                  </span>
                  <span className={`text-[13px] font-semibold ${featured ? "text-white/60" : "text-muted"}`}>{tr(plan.period)}</span>
                </p>
                <ul className={`mt-6 flex-1 space-y-3 border-t pt-5 text-sm leading-relaxed ${featured ? "border-white/15 text-white/85" : "border-line text-text"}`}>
                  {plan.features.map((feature) => (
                    <li key={feature.en} className="flex gap-2.5">
                      <Check className={`mt-0.5 size-4 shrink-0 ${featured ? "text-sun" : "text-link"}`} strokeWidth={3} aria-hidden />
                      {tr(feature)}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 [&_a]:w-full [&_a]:justify-center">
                  <ButtonLink href={plan.href} variant={featured ? "primary" : "secondary"}>
                    {tr(plan.cta)}
                  </ButtonLink>
                </div>
              </article>
            );
          })}
        </div>

        {/* Level-test request — students ask the teaching team for a real test */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-panel px-6 py-5">
          <div className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-sun">
              <ClipboardList className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-bold text-ink">{tr({ ar: "لست متأكداً من مستواك؟", en: "Not sure of your level?", fr: "Pas sûr de votre niveau ?" })}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {tr({
                  ar: "اطلب اختبار مستوى يراجعه فريق الأساتذة — مجاناً قبل اختيار خطتك.",
                  en: "Request a level test reviewed by our teaching team — free before you pick a plan.",
                  fr: "Demandez un test de niveau corrigé par l'équipe — gratuit avant de choisir.",
                })}
              </p>
            </div>
          </div>
          <ButtonLink href="/level-test" variant="secondary">
            {tr({ ar: "اطلب اختبار مستوى", en: "Request a level test", fr: "Demander un test" })}
          </ButtonLink>
        </div>

        <Callout tone="warn" title={tr({ ar: "ملاحظة عن الأسعار", en: "Note on prices" })}>
          {tr(pricing.note)}
        </Callout>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-sun text-ink">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <h2 className="font-bold text-ink">{tr({ ar: "كيف يُحدد السعر؟", en: "How the price is decided" })}</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
              <li className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />{tr({ ar: "تكلفة المحتوى ومراجعته من المختصين.", en: "The cost of content and specialist review." })}</li>
              <li className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />{tr({ ar: "تكلفة استخدام الذكاء الاصطناعي في المحادثة.", en: "The cost of AI used in conversation practice." })}</li>
              <li className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />{tr({ ar: "قدرة الفئات المستهدفة على الدفع.", en: "What target groups can afford to pay." })}</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-sun text-ink">
                <Zap className="size-4" aria-hidden />
              </span>
              <h2 className="font-bold text-ink">{tr({ ar: "قبل أن تدفع", en: "Before you pay" })}</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {tr({
                ar: "جرّب المنصة مجاناً: اختبار تحديد المستوى وبعض الدروس الأولى، بدون بطاقة بنكية.",
                en: "Try the platform free: the placement test and a few opening lessons, with no bank card.",
              })}
            </p>
            <div className="mt-5">
              <ButtonLink href="/register" variant="secondary">
                {tr({ ar: "ابدأ التجربة", en: "Start the trial" })}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Page>
    </>
  );
}
