import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs, ButtonLink, Page } from "@/components/ui";
import { blogCategories, blogPosts } from "@/lib/content/pages";
import { localize, pick } from "@/lib/content/types";

const find = (slug: string) => blogPosts.find((p) => p.slug === slug);

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = find(slug);
  return post ? { title: pick(locale, post.title), description: pick(locale, post.excerpt) } : {};
}

export default async function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  const post = find(slug);
  if (!post) notFound();
  const t = localize(locale);
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(post.date));
  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <>
      <section className="bg-sun text-ink">
        <div className="mx-auto max-w-3xl px-6 pb-12 pt-9">
          <Link href={`/blog?category=${post.category}`} className="bg-ink px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-sun">
            {t(blogCategories[post.category])}
          </Link>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-balance sm:text-5xl">{t(post.title)}</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-ink/75">{t(post.excerpt)}</p>
          <p className="mt-5 flex items-center gap-3 text-[13px] font-semibold text-ink/70">
            <span>{date}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden />
              {post.minutes} min
            </span>
          </p>
        </div>
      </section>
      <Page narrow>
        <Breadcrumbs items={[{ label: t({ ar: "المدوّنة", en: "Blog", fr: "Blog" }), href: "/blog" }, { label: t(post.title) }]} />
        <article className="space-y-5 text-[17px] leading-[1.8] text-text">
          {post.body.map((para) => (
            <p key={para.en}>{t(para)}</p>
          ))}
        </article>
        <div className="flex flex-wrap gap-3 border-t border-rule pt-6">
          <ButtonLink href="/register">{t({ ar: "ابدأ مجانًا", en: "Start free", fr: "Commencer gratuitement" })}</ButtonLink>
          <ButtonLink href="/blog" variant="secondary">
            {t({ ar: "كل المقالات", en: "All articles", fr: "Tous les articles" })}
          </ButtonLink>
        </div>
        {related.length > 0 && (
          <section>
            <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "اقرأ أيضًا", en: "Read next", fr: "À lire aussi" })}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {related.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="border border-rule p-5 transition hover:border-ink">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-muted">{t(blogCategories[p.category])}</span>
                  <h3 className="mt-2 font-display text-[18px] font-bold leading-snug text-ink">{t(p.title)}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Page>
    </>
  );
}
