import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Callout, KeyValueList, Page, PageHeader } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { certificates } from "@/lib/content/learn";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/certificates/verify/[code]">): Promise<Metadata> {
  const { locale, code } = await params;
  const certificate = certificates.find(
    (entry) => entry.code.toLowerCase() === decodeURIComponent(code).toLowerCase(),
  );
  return {
    title: certificate
      ? `${certificate.code} · ${localize(locale)({ ar: "شهادة صادرة", en: "Verified certificate" })}`
      : localize(locale)({ ar: "شهادة غير موجودة", en: "Certificate not found" }),
  };
}

export default async function VerifyCertificatePage({
  params,
}: PageProps<"/[locale]/certificates/verify/[code]">) {
  const { locale, code } = await params;
  const t = localize(locale);
  const certificate = certificates.find(
    (entry) => entry.code.toLowerCase() === decodeURIComponent(code).toLowerCase(),
  );

  if (!certificate) notFound();

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "تحقق من شهادة", en: "Verify a certificate" })}
        backHref="/certificates/verify"
        eyebrow={t({ ar: "نتيجة التحقق", en: "Verification result" })}
        title={t({ ar: "شهادة صادرة عن المنصة", en: "Certificate issued by the platform" })}
        subtitle={t({
          ar: "الرمز موجود في سجلاتنا وهذه بياناته.",
          en: "The code exists in our records, and this is its data.",
        })}
      />
      <LearnNav />
      <Page>
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-green/30 bg-green-light p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-green">
              {t({ ar: "شهادة سارية", en: "Valid certificate" })}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-primary-dark">{t(certificate.title)}</h2>
            <p className="mt-1 font-mono text-sm" dir="ltr">
              {certificate.code}
            </p>
            <div className="mt-5">
              <KeyValueList
                items={[
                  { label: t({ ar: "المتعلم", en: "Learner" }), value: t(certificate.learner) },
                  { label: t({ ar: "المستوى", en: "Level" }), value: certificate.level },
                  { label: t({ ar: "تاريخ الإصدار", en: "Issued on" }), value: certificate.date },
                  { label: t({ ar: "المنصة", en: "Platform" }), value: "I love English" },
                ]}
              />
            </div>
          </div>

          <Callout tone="warn" title={t({ ar: "نطاق الشهادة", en: "What it covers" })}>
            {t({
              ar: "تؤكد الشهادة أن صاحبها أكمل دروس هذا المستوى على المنصة. لا تعني اعتماداً رسمياً من وزارة أو مؤسسة، ولا تُستخدم كوثيقة رسمية.",
              en: "The certificate confirms that its holder completed this level's lessons on the platform. It does not imply official accreditation by a ministry or institution and must not be used as an official document.",
            })}
            <p className="mt-3 text-xs">
              {t({
                ar: "للتحقق من شهادة أخرى، عد إلى أداة التحقق وأدخل رمزها.",
                en: "To check another certificate, go back to the verification tool and enter its code.",
              })}
            </p>
          </Callout>
        </div>
      </Page>
    </>
  );
}
