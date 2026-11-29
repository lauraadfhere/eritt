import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, DataTable, KeyValueList, Page, PageHeader, ProgressBar } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { subscription } from "@/lib/content/learn";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/subscription">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "الاشتراك والدفع", en: "Subscription and payments" })} · I love English` };
}

export default async function SubscriptionPage({ params }: PageProps<"/[locale]/subscription">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "حسابك", en: "Your account" })}
        title={t({ ar: "الاشتراك والدفع", en: "Subscription and payments" })}
        subtitle={t({
          ar: "خطتك الحالية، ما بقي منها هذا الشهر، وسجل المدفوعات.",
          en: "Your current plan, what is left this month, and your payment history.",
        })}
      >
        <ButtonLink href="/pricing">{t({ ar: "ترقية الخطة", en: "Upgrade the plan" })}</ButtonLink>
        <ButtonLink href="/help" variant="secondary">
          {t({ ar: "مساعدة في الدفع", en: "Payment help" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-line bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-teal">
              {t({ ar: "الخطة الحالية", en: "Current plan" })}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-primary-dark">{t(subscription.plan)}</h2>
            <span className="mt-2 inline-flex rounded-full bg-green-light px-2.5 py-1 text-xs font-bold text-green">
              {t(subscription.status)}
            </span>

            <div className="mt-5">
              <KeyValueList
                items={[
                  { label: t({ ar: "التجديد التالي", en: "Next renewal" }), value: t(subscription.renews) },
                  { label: t({ ar: "السعر", en: "Price" }), value: t(subscription.price) },
                  { label: t({ ar: "المحادثات", en: "Conversations" }), value: t(subscription.usage) },
                ]}
              />
            </div>

            <div className="mt-4">
              <ProgressBar value={60} label={t({ ar: "المحادثات المستخدمة", en: "Conversations used" })} />
            </div>
          </div>

          <div className="space-y-4">
            <Callout tone="info" title={t({ ar: "الدفع في الجزائر", en: "Paying from Algeria" })}>
              {t({
                ar: "الأسعار وطرق الدفع النهائية (بما فيها الدفع المحلي) لم تُعتمد بعد، لذلك يظهر السعر «يُحدد لاحقاً» ولن يُخصم أي مبلغ منك الآن.",
                en: "Final prices and payment methods, including local payment, are not yet approved, so the price shows as “to be set” and you will not be charged now.",
              })}
            </Callout>
            <Callout tone="note">
              {t({
                ar: "التجربة المجانية تنتهي تلقائياً ولا تتجدد وحدها. لإلغاء التجديد، استخدم زر الإدارة أدناه قبل تاريخ التجديد.",
                en: "The free trial ends automatically and never renews by itself. To cancel a renewal, use the management button below before the renewal date.",
              })}
              <div className="mt-3">
                <ButtonLink href="/contact" variant="ghost">
                  {t({ ar: "إدارة الاشتراك", en: "Manage subscription" })}
                </ButtonLink>
              </div>
            </Callout>
          </div>
        </div>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">
            {t({ ar: "سجل المدفوعات", en: "Payment history" })}
          </h2>
          <div className="mt-4">
            <DataTable
              columns={[
                t({ ar: "التاريخ", en: "Date" }),
                t({ ar: "البيان", en: "Item" }),
                t({ ar: "المبلغ", en: "Amount" }),
                t({ ar: "الحالة", en: "Status" }),
              ]}
              rows={subscription.payments.map((payment) => [
                payment.date,
                t(payment.item),
                payment.amount,
                t(payment.status),
              ])}
            />
          </div>
          <p className="mt-3 text-xs text-muted">
            {t({
              ar: "سجل المدفوعات تجريبي في هذه النسخة، ولا يمثل عمليات دفع حقيقية.",
              en: "The payment history is sample data in this version and does not represent real transactions.",
            })}
          </p>
        </section>
      </Page>
    </>
  );
}
