import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader } from "@/components/ui";
import { pricing } from "@/lib/content/public";
import { pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/pricing">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, pricing.title)} · I love English` };
}

export default async function PricingPage({ params }: PageProps<"/[locale]/pricing">) {
  const { locale } = await params;
  const tr = (value: Parameters<typeof pick>[1]) => pick(locale, value);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={tr({ ar: "الأسعار", en: "Pricing" })}
        title={tr(pricing.title)}
        subtitle={tr(pricing.subtitle)}
      />

      <Page>
        <div className="grid gap-5 lg:grid-cols-3">
          {pricing.plans.map((plan) => (
            <div
              key={plan.slug}
              className={`flex flex-col rounded-2xl border p-6 ${
                plan.featured ? "border-primary bg-primary-light" : "border-line bg-background"
              }`}
            >
              <h2 className="text-lg font-bold text-primary-dark">{tr(plan.name)}</h2>
              <p className="mt-4 text-3xl font-bold text-primary-dark">{tr(plan.price)}</p>
              <p className="text-xs text-muted">{tr(plan.period)}</p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm leading-relaxed">
                {plan.features.map((feature) => (
                  <li key={feature.en} className="flex gap-2">
                    <span aria-hidden className="text-teal">✓</span>
                    {tr(feature)}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <ButtonLink href={plan.href} variant={plan.featured ? "primary" : "secondary"}>
                  {tr(plan.cta)}
                </ButtonLink>
              </div>
            </div>
          ))}
        </div>

        <Callout tone="warn" title={tr({ ar: "ملاحظة عن الأسعار", en: "Note on prices" })}>
          {tr(pricing.note)}
        </Callout>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line p-5">
            <h2 className="font-bold text-primary-dark">{tr({ ar: "كيف يُحدد السعر؟", en: "How the price is decided" })}</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>{tr({ ar: "تكلفة المحتوى ومراجعته من المختصين.", en: "The cost of content and specialist review." })}</li>
              <li>{tr({ ar: "تكلفة استخدام الذكاء الاصطناعي في المحادثة.", en: "The cost of AI used in conversation practice." })}</li>
              <li>{tr({ ar: "قدرة الفئات المستهدفة على الدفع.", en: "What target groups can afford to pay." })}</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-line p-5">
            <h2 className="font-bold text-primary-dark">{tr({ ar: "قبل أن تدفع", en: "Before you pay" })}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {tr({
                ar: "جرّب المنصة مجاناً: اختبار تحديد المستوى وبعض الدروس الأولى، بدون بطاقة بنكية.",
                en: "Try the platform free: the placement test and a few opening lessons, with no bank card.",
              })}
            </p>
            <div className="mt-4">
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
