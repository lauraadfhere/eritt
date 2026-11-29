import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthForm } from "@/components/AuthForm";
import Logo from "@/components/Logo";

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
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 lg:grid-cols-2 lg:py-14">
      <section className="relative hidden overflow-hidden rounded-3xl bg-primary-dark text-white lg:block">
        <Image
          src="/images/learn-english-globe.webp"
          alt={h("media.globeAlt")}
          fill
          sizes="50vw"
          className="object-cover opacity-40"
        />
        <div className="relative flex h-full flex-col justify-end gap-4 bg-gradient-to-t from-primary-dark via-primary-dark/60 to-transparent p-10">
          <h2 className="font-display text-4xl font-extrabold leading-tight">
            {h("title")}
          </h2>
          <p className="max-w-md text-base leading-relaxed text-white/85">
            {h("subtitle")}
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-6 font-display text-3xl font-bold text-primary-dark">
            {t("loginTitle")}
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            {t("loginBody")}
          </p>
        </div>
        <AuthForm mode="login" />
        <p className="mt-6 text-center text-sm text-muted">
          {t("noAccount")}{" "}
          <Link href="/register" className="font-semibold text-primary">
            {t("registerLink")}
          </Link>
        </p>
      </section>
    </div>
  );
}
