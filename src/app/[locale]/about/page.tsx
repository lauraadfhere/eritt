import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { pick } from "@/lib/content/types";

const steps = ["mission", "method", "trust"] as const;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });

  return {
    title: `${t("title")} · I love English`,
    description: t("subtitle"),
    alternates: {
      canonical: `/${locale}/about`,
      languages: Object.fromEntries(
        routing.locales.map((code) => [code, `/${code}/about`]),
      ),
    },
  };
}

export default async function AboutPage({
  params,
}: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:py-24">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-primary-dark"
      >
        <span aria-hidden className="rtl:rotate-180">
          ←
        </span>
        {t("back")}
      </Link>

      <h1 className="mt-8 max-w-2xl text-balance text-4xl font-bold leading-tight text-primary-dark sm:text-5xl">
        {t("title")}
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-lg leading-relaxed text-muted">
        {t("subtitle")}
      </p>

      {/* Community photo band — the people the mission serves */}
      <figure className="relative mt-10 overflow-hidden rounded-2xl border border-ink/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/community-students.jpg"
          alt={pick(locale, { ar: "متعلمون من المنصة", en: "Learners from the platform", fr: "Apprenants de la plateforme" })}
          loading="lazy"
          className="h-64 w-full object-cover sm:h-96"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" aria-hidden />
        <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sun">
            {pick(locale, { ar: "من أجلهم نبني", en: "Who we build for", fr: "Pour qui nous construisons" })}
          </p>
          <p className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
            {pick(locale, { ar: "متعلمون حقيقيون، من كل الأعمار.", en: "Real learners, of every age.", fr: "De vrais apprenants, de tous âges." })}
          </p>
        </figcaption>
      </figure>

      <ol className="mt-12 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <li
            key={step}
            className="rounded-2xl border border-line bg-background p-6"
          >
            <h2 className="text-base font-semibold text-primary">
              {t(`steps.${step}.title`)}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t(`steps.${step}.body`)}
            </p>
          </li>
        ))}
      </ol>

      <p className="mt-10 max-w-2xl rounded-xl bg-accent/10 p-4 text-sm leading-relaxed text-foreground">
        {t("note")}
      </p>
    </div>
  );
}
