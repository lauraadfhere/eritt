import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Callout, Field, Page, PageHeader, Submit } from "@/components/ui";
import { localize } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/certificates/verify">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "تحقق من شهادة", en: "Verify a certificate", fr: "Vérifier un certificat" }) };
}

async function lookup(formData: FormData) {
  "use server";
  const locale = String(formData.get("locale") ?? "ar");
  const code = String(formData.get("code") ?? "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
  redirect(code ? `/${locale}/certificates/verify/${code}` : `/${locale}/certificates/verify?error=missing`);
}

export default async function VerifyPage({ params, searchParams }: PageProps<"/[locale]/certificates/verify">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  return (
    <>
      <PageHeader
        title={t({ ar: "تحقق من شهادة", en: "Verify a certificate", fr: "Vérifier un certificat" })}
        subtitle={t({ ar: "أدخل الرمز المطبوع على الشهادة (مثل ILE-8F3K-92QZ) لتعرف إن كانت صادرة عن المنصة وسارية.", en: "Enter the code printed on the certificate (like ILE-8F3K-92QZ) to see whether the platform issued it and whether it is valid.", fr: "Saisissez le code imprimé sur le certificat (ex. ILE-8F3K-92QZ)." })}
      />
      <Page narrow>
        {sp.error === "missing" && <Callout tone="warn">{t({ ar: "أدخل رمزاً.", en: "Enter a code.", fr: "Saisissez un code." })}</Callout>}
        <form action={lookup} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="locale" value={locale} />
          <div className="min-w-64 flex-1">
            <Field label={t({ ar: "رمز التحقق", en: "Verification code", fr: "Code" })} name="code" required dir="ltr" autoComplete="off" placeholder="ILE-XXXX-XXXX" />
          </div>
          <Submit variant="dark">{t({ ar: "تحقق", en: "Verify", fr: "Vérifier" })}</Submit>
        </form>
      </Page>
    </>
  );
}
