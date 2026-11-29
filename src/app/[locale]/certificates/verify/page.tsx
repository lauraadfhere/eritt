import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink, Page, PageHeader } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/certificates/verify">): Promise<Metadata> {
  const { locale } = await params;
  const t = localize(locale);
  return { title: `${t({ ar: "التحقق من شهادة", en: "Verify a certificate" })} · I love English` };
}

export default async function VerifyIndexPage({
  params,
  searchParams,
}: PageProps<"/[locale]/certificates/verify">) {
  const { locale } = await params;
  const query = await searchParams;
  const t = localize(locale);
  const code = typeof query.code === "string" ? query.code.trim() : "";

  if (code) redirect(`/${locale}/certificates/verify/${encodeURIComponent(code)}`);

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "الشهادات", en: "Certificates" })}
        backHref="/certificates"
        eyebrow={t({ ar: "أداة تحقق", en: "Verification tool" })}
        title={t({ ar: "تحقق من شهادة", en: "Verify a certificate" })}
        subtitle={t({
          ar: "أدخل رمز الشهادة المطبوع عليها للتأكد من أنها صادرة عن المنصة ومن تاريخ إصدارها.",
          en: "Enter the code printed on the certificate to check that it was issued by the platform and when.",
        })}
      />
      <LearnNav />
      <Page>
        <form method="get" className="max-w-xl rounded-2xl border border-line bg-white p-5">
          <label htmlFor="code" className="text-sm font-bold text-primary-dark">
            {t({ ar: "رمز الشهادة", en: "Certificate code" })}
          </label>
          <input
            id="code"
            name="code"
            required
            dir="ltr"
            placeholder="ILE-A1-2026-0184"
            className="mt-2 w-full rounded-md border border-line px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark"
          >
            {t({ ar: "تحقق", en: "Verify" })}
          </button>
        </form>
        <div className="mt-4">
          <ButtonLink href="/certificates" variant="ghost">
            {t({ ar: "شهاداتي", en: "My certificates" })}
          </ButtonLink>
        </div>
      </Page>
    </>
  );
}
