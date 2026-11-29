import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ideaSlugs, isIdeaSlug } from "@/lib/key-ideas";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    ideaSlugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/key-ideas/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isIdeaSlug(slug)) return {};
  const t = await getTranslations({ locale, namespace: "KeyIdeas" });

  return {
    title: `${t(`ideas.${slug}.title`)} · I love English`,
    description: t(`ideas.${slug}.summary`),
    alternates: {
      canonical: `/${locale}/key-ideas/${slug}`,
      languages: Object.fromEntries(
        routing.locales.map((code) => [code, `/${code}/key-ideas/${slug}`]),
      ),
    },
  };
}

export default async function KeyIdeaPage({
  params,
}: PageProps<"/[locale]/key-ideas/[slug]">) {
  const { locale, slug } = await params;
  if (!isIdeaSlug(slug)) notFound();
  const t = await getTranslations({ locale, namespace: "KeyIdeas" });

  const sections = t.raw(`ideas.${slug}.sections`) as {
    heading: string;
    items: string[];
  }[];
  const note = t(`ideas.${slug}.note`);
  const index = ideaSlugs.indexOf(slug);

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-16 sm:py-24">
      <Link
        href="/key-ideas"
        className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-primary-dark"
      >
        <span aria-hidden className="rtl:rotate-180">
          ←
        </span>
        {t("back")}
      </Link>

      <p className="mt-8 text-sm font-bold text-teal">
        {String(index + 1).padStart(2, "0")} · {t("ideaLabel")}
      </p>
      <h1 className="mt-2 text-balance text-4xl font-bold leading-tight text-primary-dark sm:text-5xl">
        {t(`ideas.${slug}.title`)}
      </h1>
      <p className="mt-4 text-pretty text-lg leading-relaxed text-muted">
        {t(`ideas.${slug}.summary`)}
      </p>

      <div className="mt-12 space-y-6">
        {sections.map((section) => (
          <section
            key={section.heading}
            className="rounded-2xl border border-line bg-background p-6"
          >
            <h2 className="text-lg font-semibold text-primary">
              {section.heading}
            </h2>
            <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-relaxed text-foreground">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-10 rounded-xl bg-accent/10 p-4 text-sm leading-relaxed text-foreground">
        {note}
      </p>
    </div>
  );
}
