import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthForm } from "@/components/AuthForm";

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

  return (
    <div className="mx-auto w-full max-w-md px-5 py-16">
      <h1 className="text-3xl font-bold text-primary-dark">{t("registerTitle")}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{t("registerBody")}</p>
      <AuthForm mode="register" />
      <p className="mt-6 text-sm text-muted">
        {t("hasAccount")}{" "}
        <Link href="/login" className="font-semibold text-primary">
          {t("loginLink")}
        </Link>
      </p>
    </div>
  );
}
