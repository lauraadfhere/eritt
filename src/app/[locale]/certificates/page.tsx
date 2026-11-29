import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ButtonLink, Callout, DataTable, Page, PageHeader } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { certificates } from "@/lib/content/learn";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/certificates">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "الشهادات", en: "Certificates" })} · I love English` };
}

export default async function CertificatesPage({ params }: PageProps<"/[locale]/certificates">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "إنجازاتك", en: "Your achievements" })}
        title={t({ ar: "الشهادات", en: "Certificates" })}
        subtitle={t({
          ar: "شهادة لكل مستوى تُكمله. كل شهادة تحمل رمزاً يمكن لأي شخص التحقق منه.",
          en: "A certificate for each level you complete. Each one carries a code anyone can verify.",
        })}
      >
        <ButtonLink href="/certificates/verify">{t({ ar: "تحقق من شهادة", en: "Verify a certificate" })}</ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <Callout tone="warn" title={t({ ar: "ملاحظة مهمة", en: "Important note" })}>
          {t({
            ar: "هذه الشهادات تثبت إتمامك لدروس المنصة فقط، وليست معترفاً بها رسمياً من أي جهة. لن تُقدَّم كشهادة رسمية إلا بعد موافقة الجهات المختصة.",
            en: "These certificates confirm that you completed the platform's lessons only; they are not officially recognised by any authority. They will not be presented as official certificates unless the competent authorities approve them.",
          })}
        </Callout>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">
            {t({ ar: "شهاداتي", en: "My certificates" })}
          </h2>
          <div className="mt-4">
            <DataTable
              columns={[
                t({ ar: "الشهادة", en: "Certificate" }),
                t({ ar: "المستوى", en: "Level" }),
                t({ ar: "التاريخ", en: "Date" }),
                t({ ar: "الحالة", en: "Status" }),
                t({ ar: "الرمز", en: "Code" }),
              ]}
              rows={certificates.map((certificate) => [
                t(certificate.title),
                certificate.level,
                certificate.date,
                <span key={`${certificate.code}-s`} className="rounded-full bg-green-light px-2 py-0.5 text-xs font-bold text-green">
                  {t({ ar: "سارية", en: "Valid" })}
                </span>,
                <Link
                  key={certificate.code}
                  href={`/certificates/verify/${certificate.code}`}
                  className="font-mono text-xs text-primary underline underline-offset-4"
                  dir="ltr"
                >
                  {certificate.code}
                </Link>,
              ])}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-line p-5">
          <h2 className="text-lg font-bold text-primary-dark">
            {t({ ar: "كيف تحصل على الشهادة؟", en: "How do you earn one?" })}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {t({
              ar: "أكمل كل دروس المستوى واجتز تمرينه الأخير بنسبة ٧٠٪ على الأقل. تصدر الشهادة تلقائياً في صفحة التقدّم.",
              en: "Complete every lesson in the level and pass its final exercise with at least 70%. The certificate is issued automatically on the progress page.",
            })}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/progress" variant="secondary">
              {t({ ar: "تقدّمي", en: "My progress" })}
            </ButtonLink>
            <ButtonLink href="/path" variant="ghost">
              {t({ ar: "المسار", en: "Learning path" })}
            </ButtonLink>
          </div>
        </section>
      </Page>
    </>
  );
}
