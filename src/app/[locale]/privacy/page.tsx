import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader } from "@/components/ui";
import { privacy } from "@/lib/content/public";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, privacy.title)} · I love English` };
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t(privacy.updated)}
        title={t(privacy.title)}
        subtitle={t(privacy.subtitle)}
      />

      <Page>
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-8">
            {privacy.sections.map((section) => (
              <section key={section.title.en}>
                <h2 className="text-lg font-bold text-primary-dark">{t(section.title)}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{t(section.body)}</p>
              </section>
            ))}
          </div>

          <aside className="space-y-4">
            <Callout tone="info" title={t({ ar: "بيانات الأطفال", en: "Children's data" })}>
              {t({
                ar: "لا يُنشأ حساب لمن هو دون ١٦ سنة دون موافقة ولي الأمر، ويمكن للولي مراجعة بيانات الطفل أو حذف الحساب في أي وقت.",
                en: "No account is created for anyone under 16 without parental consent, and a guardian may review the child's data or delete the account at any time.",
              })}
            </Callout>
            <div className="rounded-2xl border border-line p-5 text-sm leading-relaxed text-muted">
              <h2 className="font-bold text-primary-dark">
                {t({ ar: "طلب بياناتك", en: "Request your data" })}
              </h2>
              <p className="mt-2">
                {t({
                  ar: "لطلب نسخة أو تصحيح أو حذف، استخدم صفحة الاتصال واذكر البريد المرتبط بالحساب.",
                  en: "To request a copy, a correction or deletion, use the contact page and include the email linked to the account.",
                })}
              </p>
            </div>
          </aside>
        </div>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/terms" variant="secondary">
            {t({ ar: "شروط الخدمة", en: "Terms of service" })}
          </ButtonLink>
          <ButtonLink href="/parental-consent" variant="secondary">
            {t({ ar: "موافقة ولي الأمر", en: "Parental consent" })}
          </ButtonLink>
          <ButtonLink href="/contact" variant="ghost">
            {t({ ar: "تواصل معنا", en: "Contact us" })}
          </ButtonLink>
        </div>
      </Page>
    </>
  );
}
