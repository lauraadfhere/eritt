import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ideaSlugs } from "@/lib/key-ideas";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/key-ideas">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "KeyIdeas" });

  return {
    title: `${t("title")} · I love English`,
    description: t("subtitle"),
    alternates: {
      canonical: `/${locale}/key-ideas`,
      languages: Object.fromEntries(
        routing.locales.map((code) => [code, `/${code}/key-ideas`]),
      ),
    },
  };
}

export default async function KeyIdeasPage({
  params,
}: PageProps<"/[locale]/key-ideas">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "KeyIdeas" });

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
      <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
        {t("subtitle")}
      </p>

      <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ideaSlugs.map((slug, index) => (
          <li key={slug}>
            <Link
              href={`/key-ideas/${slug}`}
              className="flex h-full flex-col rounded-2xl border border-line bg-background p-6 transition hover:border-primary"
            >
              <span className="text-sm font-bold text-teal">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-2 text-lg font-semibold text-primary-dark">
                {t(`ideas.${slug}.title`)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {t(`ideas.${slug}.summary`)}
              </p>
            </Link>
          </li>
        ))}
      </ol>

      <section className="mt-16 rounded-2xl border border-line bg-background p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-primary-dark">
          {t("journey.title")}
        </h2>
        <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm leading-relaxed text-foreground">
          {(t.raw("journey.steps") as string[]).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-2xl bg-accent/10 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-primary-dark">
          {t("conclusion.title")}
        </h2>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-foreground">
          {t("conclusion.body")}
        </p>
      </section>
    </div>
  );
}
