import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthPageShell } from "@/components/AuthPageShell";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/register">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: `${t("registerTitle")} · I love English` };
}

// Public registration always creates a learner account; staff roles are assigned only by admins.
export default async function RegisterPage({
  params,
}: PageProps<"/[locale]/register">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  const h = await getTranslations({ locale, namespace: "Home" });

  return (
    <AuthPageShell
      locale={locale}
      title={t("registerTitle")}
      description={t("registerBody")}
      backHome={t("backHome")}
      homeEyebrow={h("eyebrow")}
      homeTitle={h("title")}
      homeSubtitle={h("subtitle")}
      imageAlt={h("heroImageAlt")}
      bgImage="/register-hero.png"
    >
      <AuthForm mode="register" />
      <p className="mt-6 text-sm text-muted">
        {t("hasAccount")}{" "}
        <Link href="/login" className="font-semibold text-primary">
          {t("loginLink")}
        </Link>
      </p>
    </AuthPageShell>
  );
}
