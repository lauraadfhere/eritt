import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader } from "@/components/ui";
import { terms } from "@/lib/content/public";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, terms.title)} · I love English` };
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t(terms.updated)}
        title={t(terms.title)}
        subtitle={t(terms.subtitle)}
      />

      <Page>
        <div className="max-w-3xl space-y-8">
          {terms.sections.map((section) => (
            <section key={section.title.en}>
              <h2 className="text-lg font-bold text-primary-dark">{t(section.title)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(section.body)}</p>
            </section>
          ))}
        </div>

        <Callout tone="warn" title={t({ ar: "الشهادات", en: "Certificates" })}>
          {t({
            ar: "شهادة المنصة تثبت إتمام دروسها فقط، وليست اعتماداً رسمياً ولا معادلة لأي شهادة حكومية أو دولية ما لم توافق الجهات المختصة على ذلك.",
            en: "A platform certificate records completion of its lessons only. It is not an official accreditation and is not equivalent to any government or international certificate unless the competent authorities approve it.",
          })}
        </Callout>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/parental-consent" variant="secondary">
            {t({ ar: "موافقة ولي الأمر", en: "Parental consent" })}
          </ButtonLink>
          <ButtonLink href="/privacy" variant="secondary">
            {t({ ar: "سياسة الخصوصية", en: "Privacy policy" })}
          </ButtonLink>
          <ButtonLink href="/contact" variant="ghost">
            {t({ ar: "سؤال عن الشروط؟", en: "A question about these terms?" })}
          </ButtonLink>
        </div>
      </Page>
    </>
  );
}
