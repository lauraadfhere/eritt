import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthPageShell } from "@/components/AuthPageShell";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/login">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: `${t("loginTitle")} · I love English` };
}

export default async function LoginPage({
  params,
}: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  const h = await getTranslations({ locale, namespace: "Home" });

  return (
    <AuthPageShell
      locale={locale}
      title={t("loginTitle")}
      description={t("loginBody")}
      backHome={t("backHome")}
      homeEyebrow={h("eyebrow")}
      homeTitle={h("title")}
      homeSubtitle={h("subtitle")}
      imageAlt={h("heroImageAlt")}
    >
      <AuthForm mode="login" />
      <p className="mt-6 text-start text-sm text-muted">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-semibold text-primary">
          {t("registerLink")}
        </Link>
      </p>
    </AuthPageShell>
  );
}
