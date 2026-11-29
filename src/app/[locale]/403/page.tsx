import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/403">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: `${t("forbiddenTitle")} · I love English` };
}

export default async function ForbiddenPage({
  params,
}: PageProps<"/[locale]/403">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });

  return (
    <div className="mx-auto w-full max-w-md px-5 py-16">
      <h1 className="text-3xl font-bold text-danger">{t("forbiddenTitle")}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{t("forbiddenBody")}</p>
      <Link href="/" className="mt-6 inline-block text-sm font-semibold text-primary">
        {t("backHome")}
      </Link>
    </div>
  );
}
