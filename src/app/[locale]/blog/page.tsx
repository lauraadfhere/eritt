import type { Metadata } from "next";
import { ArrowRight, Clock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Page, PageHeader } from "@/components/ui";
import { blogCategories, blogPosts } from "@/lib/content/pages";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "المدوّنة", en: "Blog", fr: "Blog" }) };
}

const dateFmt = (locale: string, iso: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

// §4.15 — tips, common mistakes, exam prep and career articles, filterable
// by category and searchable.
export default async function BlogPage({ params, searchParams }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const cat = typeof sp.category === "string" && sp.category in blogCategories ? sp.category : "";
  const q = (typeof sp.q === "string" ? sp.q : "").trim().toLowerCase();
  const posts = blogPosts.filter(
    (p) => (!cat || p.category === cat) && (!q || [p.title, p.excerpt].some((v) => t(v).toLowerCase().includes(q))),
  );
  const [lead, ...rest] = posts;

  return (
    <>
      <PageHeader
        title={t({ ar: "المدوّنة", en: "The blog", fr: "Le blog" })}
        subtitle={t({ ar: "نصائح لتعلّم الإنجليزية، أخطاء شائعة عند الجزائريين، تحضير الامتحانات، والإنجليزية المهنية.", en: "Tips for learning English, common mistakes Algerians make, exam prep and English for work.", fr: "Conseils, erreurs fréquentes, préparation aux examens et anglais professionnel." })}
      />
      <Page>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Link href="/blog" className={`border px-4 py-2 text-[14px] font-semibold ${!cat ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>
              {t({ ar: "الكل", en: "All", fr: "Tout" })}
            </Link>
            {Object.entries(blogCategories).map(([key, label]) => (
              <Link key={key} href={`/blog?category=${key}`} className={`border px-4 py-2 text-[14px] font-semibold ${cat === key ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>
                {t(label)}
              </Link>
            ))}
          </div>
          <form role="search" className="flex">
            {cat && <input type="hidden" name="category" value={cat} />}
            <input name="q" defaultValue={q} aria-label={t({ ar: "ابحث", en: "Search", fr: "Rechercher" })} placeholder={t({ ar: "ابحث في المقالات…", en: "Search articles…", fr: "Rechercher…" })} className="h-10 w-56 border border-rule px-3 text-[14px] outline-none focus:border-ink" />
          </form>
        </div>

        {!lead && <p className="border border-rule bg-panel p-6 text-muted">{t({ ar: "لا توجد مقالات.", en: "No articles found.", fr: "Aucun article." })}</p>}

        {lead && (
          <Link href={`/blog/${lead.slug}`} className="group grid gap-6 bg-sun p-7 text-ink sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div>
              <span className="bg-ink px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-sun">{t(blogCategories[lead.category])}</span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-balance sm:text-4xl">{t(lead.title)}</h2>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-ink/75">{t(lead.excerpt)}</p>
              <p className="mt-4 flex items-center gap-3 text-[13px] font-semibold text-ink/70">
                <span>{dateFmt(locale, lead.date)}</span>
                <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{lead.minutes} min</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-2 font-display text-[17px] font-bold underline underline-offset-4 group-hover:no-underline">
              {t({ ar: "اقرأ المقال", en: "Read the article", fr: "Lire l'article" })}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </span>
          </Link>
        )}

        {rest.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex flex-col border border-rule bg-white p-6 transition hover:border-ink hover:shadow-[0_14px_30px_-18px_rgba(20,20,20,0.45)]">
                <span className="w-fit bg-panel px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-ink">{t(blogCategories[p.category])}</span>
                <h3 className="mt-4 font-display text-[21px] font-bold leading-snug text-ink group-hover:text-link">{t(p.title)}</h3>
                <p className="mt-2 flex-1 text-[14px] leading-relaxed text-muted">{t(p.excerpt)}</p>
                <p className="mt-5 flex items-center gap-3 text-[12px] font-semibold text-muted">
                  <span>{dateFmt(locale, p.date)}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{p.minutes} min</span>
                </p>
              </Link>
            ))}
          </div>
        )}
      </Page>
    </>
  );
}
