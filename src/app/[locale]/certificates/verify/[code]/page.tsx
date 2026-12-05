import type { Metadata } from "next";
import { ButtonLink, Callout, KeyValueList, Page, PageHeader } from "@/components/ui";
import { localize } from "@/lib/content/types";
import { certificateByCode } from "@/lib/learn/data";
import { paths } from "@/lib/library";
import { safe } from "@/lib/db";

export async function generateMetadata({ params }: PageProps<"/[locale]/certificates/verify/[code]">): Promise<Metadata> {
  const { code } = await params;
  return { title: decodeURIComponent(code), robots: { index: false } };
}

export default async function VerifyResultPage({ params }: PageProps<"/[locale]/certificates/verify/[code]">) {
  const { locale, code } = await params;
  const t = localize(locale);
  const cert = await safe(() => certificateByCode(decodeURIComponent(code)), null);

  return (
    <>
      <PageHeader
        title={t({ ar: "نتيجة التحقق", en: "Verification result", fr: "Résultat" })}
        backHref="/certificates/verify"
        backLabel={t({ ar: "تحقق من رمز آخر", en: "Check another code", fr: "Vérifier un autre code" })}
      />
      <Page narrow>
        {!cert ? (
          <Callout tone="danger" title={t({ ar: "الرمز غير موجود", en: "Code not found", fr: "Code introuvable" })}>
            {t({
              ar: "لم نُصدر شهادة بهذا الرمز. تأكّد من كتابته كما هو مطبوع.",
              en: "We have not issued a certificate with this code. Check that it is typed exactly as printed.",
              fr: "Aucun certificat avec ce code. Vérifiez la saisie.",
            })}
          </Callout>
        ) : (
          <>
            <Callout
              tone={cert.status === "valid" ? "success" : "danger"}
              title={
                cert.status === "valid"
                  ? t({ ar: "شهادة سارية صادرة عن المنصة", en: "Valid certificate issued by the platform", fr: "Certificat valide délivré par la plateforme" })
                  : t({ ar: "هذه الشهادة ملغاة", en: "This certificate was revoked", fr: "Ce certificat a été révoqué" })
              }
            >
              {cert.status === "revoked" && cert.revokedReason}
            </Callout>
            <KeyValueList
              items={[
                { label: t({ ar: "الاسم", en: "Holder", fr: "Titulaire" }), value: cert.holderName },
                {
                  label: t({ ar: "النوع", en: "Type", fr: "Type" }),
                  value:
                    cert.type === "completion"
                      ? t({ ar: "شهادة إتمام (المستوى ١)", en: "Completion certificate (level 1)", fr: "Certificat de parcours (niveau 1)" })
                      : t({ ar: "شهادة مستوى موثّق (المستوى ٢)", en: "Verified level certificate (level 2)", fr: "Niveau vérifié (niveau 2)" }),
                },
                { label: "CEFR", value: cert.level },
                { label: t({ ar: "المسار", en: "Path", fr: "Parcours" }), value: paths.find((p) => p.id === cert.pathId)?.name ?? "—" },
                { label: t({ ar: "مراقَب", en: "Proctored", fr: "Surveillé" }), value: cert.proctored ? t({ ar: "نعم", en: "Yes", fr: "Oui" }) : t({ ar: "لا", en: "No", fr: "Non" }) },
                { label: t({ ar: "تاريخ الإصدار", en: "Issued", fr: "Délivré le" }), value: new Date(cert.$createdAt).toLocaleDateString(locale) },
                { label: t({ ar: "الرمز", en: "Code", fr: "Code" }), value: <span dir="ltr">{cert.code}</span> },
              ]}
            />
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={`/certificates/verify/${cert.code}/pdf`} size="sm">
                {t({ ar: "تحميل الشهادة PDF", en: "Download PDF", fr: "Télécharger le PDF" })}
              </ButtonLink>
            </div>
            <p className="text-[13px] text-muted">
              {t({
                ar: "هذه شهادة صادرة عن المنصة، وليست شهادة رسمية من جهة حكومية.",
                en: "This certificate is issued by the platform; it is not an official government certificate.",
                fr: "Certificat délivré par la plateforme, et non par une autorité officielle.",
              })}
            </p>
          </>
        )}
        <ButtonLink href="/" variant="secondary">
          {t({ ar: "الرئيسية", en: "Home", fr: "Accueil" })}
        </ButtonLink>
      </Page>
    </>
  );
}
