import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthPageShell } from "@/components/AuthPageShell";
import { getUser } from "@/lib/session";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/login">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: `${t("loginTitle")} · I love English` };
}

export default async function LoginPage({
  params,
  searchParams,
}: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  const { next } = await searchParams;
  const t = await getTranslations({ locale, namespace: "Auth" });
  const h = await getTranslations({ locale, namespace: "Home" });
  const nextPath = typeof next === "string" && /^\/(?!\/)[\w\-/]*$/.test(next) && !next.startsWith("/login") ? next : undefined;

  // Already signed in — skip the form and land where you were heading.
  if (await getUser()) redirect(`/${locale}${nextPath ?? "/dashboard"}`);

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
      bgImage="/login-hero.png"
    >
      <AuthForm mode="login" next={nextPath} />
      <p className="mt-6 text-start text-sm text-muted">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-semibold text-primary">
          {t("registerLink")}
        </Link>
      </p>
    </AuthPageShell>
  );
}
