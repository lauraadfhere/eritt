import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { AiPractice } from "@/components/learn/AiPractice";
import { aiConversation, subscription } from "@/lib/content/learn";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/ai-practice">): Promise<Metadata> {
  const { locale } = await params;
  const t = localize(locale);
  return { title: `${t(aiConversation.title)} · I love English` };
}

export default async function AiPracticePage({ params }: PageProps<"/[locale]/ai-practice">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "تدريب حر", en: "Free practice" })}
        title={t(aiConversation.title)}
        subtitle={t(aiConversation.scenario)}
      >
        <ButtonLink href="/tracks/shopkeeper" variant="secondary">
          {t({ ar: "مسار البائع", en: "Shopkeeper track" })}
        </ButtonLink>
        <ButtonLink href="/vocabulary" variant="ghost">
          {t({ ar: "كلماتي", en: "My words" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <AiPractice
              opening={aiConversation.opening}
              demo={aiConversation.demo}
              fallback={aiConversation.fallback}
              reportLabel={t(aiConversation.report)}
              reportedLabel={t(aiConversation.reported)}
            />
            <p className="text-xs text-muted">
              {t({
                ar: "اكتب بالإنجليزية فقط. تصحيح الجملة يظهر أسفل رد المحادثة عند الحاجة.",
                en: "Write in English only. A correction appears under the reply when needed.",
              })}
            </p>
          </div>

          <aside className="space-y-5">
            <Callout tone="warn" title={t({ ar: "نسخة تجريبية", en: "Demo version" })}>
              {t(aiConversation.disclaimer)}
            </Callout>

            <section className="rounded-2xl border border-line p-5 text-sm">
              <h2 className="font-bold text-primary-dark">
                {t({ ar: "حدود الاستخدام", en: "Usage limit" })}
              </h2>
              <p className="mt-2 text-muted">{t(subscription.usage)}</p>
              <div className="mt-3">
                <ButtonLink href="/subscription" variant="ghost">
                  {t({ ar: "تفاصيل الاشتراك", en: "Subscription details" })}
                </ButtonLink>
              </div>
            </section>

            <section className="rounded-2xl border border-line p-5 text-sm">
              <h2 className="font-bold text-primary-dark">
                {t({ ar: "أمثلة تجرّبها", en: "Try saying" })}
              </h2>
              <ul className="mt-2 space-y-1.5 text-muted" dir="ltr">
                <li>“I would like two kilos of tomatoes.”</li>
                <li>“How much is a kilo?”</li>
                <li>“That is too expensive.”</li>
              </ul>
            </section>
          </aside>
        </div>
      </Page>
    </>
  );
}
