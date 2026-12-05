import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, ButtonLink, Callout, EmptyState, Page, Panel } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { requireSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { certificatesFor } from "@/lib/learn/data";
import { paths } from "@/lib/library";

export async function generateMetadata({ params }: PageProps<"/[locale]/certificates">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "شهاداتي", en: "My certificates", fr: "Mes certificats" }) };
}

export default async function CertificatesPage({ params }: PageProps<"/[locale]/certificates">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await requireSession();
  const certs = await certificatesFor(session.active.$id);

  return (
    <>
      <HeroBanner title={t({ ar: "شهاداتي", en: "My certificates", fr: "Mes certificats" })} description={t({ ar: "لكل شهادة رمز يمكن لأي جهة التحقق منه على صفحة التحقق العامة.", en: "Every certificate has a code anyone can check on the public verification page.", fr: "Chaque certificat a un code vérifiable publiquement." })} />
      <LearnShell active="/certificates">
      <Page>
        <Callout tone="note">
          {t({
            ar: "شهادة الإتمام تثبت أنك أنهيت مساراً على المنصة، وشهادة المستوى الموثّق يصدرها فريق التقييم بعد اختبار مراقَب. لا نصف أي شهادة بأنها «معترف بها رسمياً» قبل وجود اعتراف مكتوب.",
            en: "A completion certificate shows you finished a path on the platform. A verified level certificate is issued by the assessment team after a supervised test. We never call a certificate “officially recognised” before written recognition exists.",
            fr: "Le certificat de parcours atteste que vous avez terminé un parcours. Le certificat de niveau vérifié est délivré après un test surveillé. Aucun certificat n'est présenté comme « officiellement reconnu » sans reconnaissance écrite.",
          })}
        </Callout>
        {certs.length === 0 ? (
          <EmptyState action={<ButtonLink href="/path">{t({ ar: "افتح المسارات", en: "Open the paths", fr: "Voir les parcours" })}</ButtonLink>}>
            {t({ ar: "لا شهادات بعد. أنهِ كل الدروس المتاحة في مسار لتحصل على شهادة إتمام.", en: "No certificates yet. Finish every available lesson in a path to earn a completion certificate.", fr: "Pas encore de certificat. Terminez un parcours pour en obtenir un." })}
          </EmptyState>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {certs.map((c) => (
              <Panel key={c.$id} title={c.type === "completion" ? t({ ar: "شهادة إتمام", en: "Completion certificate", fr: "Certificat de parcours" }) : t({ ar: "شهادة مستوى موثّق", en: "Verified level certificate", fr: "Certificat de niveau vérifié" })} aside={<Badge tone={c.status === "valid" ? "brand" : "danger"}>{c.status === "valid" ? t({ ar: "سارية", en: "Valid", fr: "Valide" }) : t({ ar: "ملغاة", en: "Revoked", fr: "Révoqué" })}</Badge>}>
                <p className="text-[22px] font-semibold">{c.holderName}</p>
                <p className="mt-1 text-[14px] text-muted" lang="en">
                  {c.level} · {paths.find((p) => p.id === c.pathId)?.name ?? t({ ar: "تقييم مراقَب", en: "Supervised assessment", fr: "Évaluation surveillée" })} · {new Date(c.$createdAt).toLocaleDateString(locale)}
                </p>
                <p className="mt-4 text-[14px]">
                  {t({ ar: "رمز التحقق", en: "Verification code", fr: "Code de vérification" })}:{" "}
                  <Link href={`/certificates/verify/${c.code}`} className="font-semibold text-link underline" dir="ltr">{c.code}</Link>
                </p>
                <div className="mt-4">
                  <ButtonLink href={`/certificates/verify/${c.code}/pdf`} variant="secondary" size="sm">
                    {t({ ar: "تحميل PDF", en: "Download PDF", fr: "Télécharger le PDF" })}
                  </ButtonLink>
                </div>
              </Panel>
            ))}
          </div>
        )}
      </Page>
      </LearnShell>
    </>
  );
}
