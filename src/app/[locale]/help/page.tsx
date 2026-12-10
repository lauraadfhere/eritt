import type { Metadata } from "next";
import { ChevronDown, MessageCircle, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ButtonLink, Page } from "@/components/ui";
import { MarketingHero } from "@/components/shell/MarketingHero";
import { faq, quickGuide } from "@/lib/content/pages";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/help">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "الأسئلة الشائعة والمساعدة", en: "FAQ and help center", fr: "FAQ et aide" }) };
}

// §4.16 — searchable FAQ grouped by topic, quick-start guide, support CTA.
export default async function HelpPage({ params, searchParams }: PageProps<"/[locale]/help">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const q = (typeof sp.q === "string" ? sp.q : "").trim().toLowerCase();
  const topic = typeof sp.topic === "string" ? sp.topic : "";

  const groups = faq
    .map((g, i) => ({
      ...g,
      key: String(i),
      items: g.items.filter((it) => !q || [it.q, it.a].some((v) => Object.values(v).some((s) => s?.toLowerCase().includes(q)))),
    }))
    .filter((g) => g.items.length && (!topic || g.key === topic));
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <MarketingHero
        title={t({ ar: "كيف يمكننا مساعدتك؟", en: "How can we help?", fr: "Comment pouvons-nous aider ?" })}
        subtitle={t({ ar: "إجابات عن الاشتراك والشهادات والأجهزة والمستويات.", en: "Answers about subscriptions, certificates, devices and levels.", fr: "Réponses sur l'abonnement, les certificats, les appareils et les niveaux." })}
      >
        <form className="flex w-full max-w-xl overflow-hidden rounded-md shadow-[0_14px_30px_-14px_rgba(20,20,20,0.4)]" role="search">
          {topic && <input type="hidden" name="topic" value={topic} />}
          <label className="sr-only" htmlFor="help-q">{t({ ar: "ابحث", en: "Search", fr: "Rechercher" })}</label>
          <input
            id="help-q"
            name="q"
            defaultValue={q}
            placeholder={t({ ar: "ابحث في الأسئلة…", en: "Search the questions…", fr: "Rechercher…" })}
            className="h-12 min-w-0 flex-1 bg-white px-4 text-[15px] text-ink outline-none"
          />
          <button type="submit" className="grid h-12 w-14 shrink-0 place-items-center bg-ink text-sun transition hover:bg-[#2a2a2a]" aria-label={t({ ar: "ابحث", en: "Search", fr: "Rechercher" })}>
            <Search className="size-5" aria-hidden />
          </button>
        </form>
      </MarketingHero>

      <Page>
        <div className="flex flex-wrap gap-2">
          <Link href={q ? `/help?q=${encodeURIComponent(q)}` : "/help"} className={`border px-4 py-2 text-[14px] font-semibold ${!topic ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>
            {t({ ar: "الكل", en: "All", fr: "Tout" })}
          </Link>
          {faq.map((g, i) => (
            <Link
              key={g.topic.en}
              href={`/help?topic=${i}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`border px-4 py-2 text-[14px] font-semibold ${topic === String(i) ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}
            >
              {t(g.topic)}
            </Link>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-8">
            {total === 0 && (
              <p className="border border-rule bg-panel p-6 text-[15px] text-muted">
                {t({ ar: "لا توجد نتائج. جرّب كلمة أخرى أو راسلنا.", en: "No results. Try another word or message us.", fr: "Aucun résultat. Essayez un autre mot ou écrivez-nous." })}
              </p>
            )}
            {groups.map((g) => (
              <section key={g.topic.en}>
                <h2 className="font-display text-[22px] font-bold text-ink">{t(g.topic)}</h2>
                <div className="mt-3 divide-y divide-rule border-y border-rule">
                  {g.items.map((it) => (
                    <details key={it.q.en} className="group py-4" open={Boolean(q)}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                        {t(it.q)}
                        <ChevronDown className="size-5 shrink-0 transition group-open:rotate-180" aria-hidden />
                      </summary>
                      <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{t(it.a)}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="space-y-6">
            <div className="bg-sun p-5 text-ink">
              <h2 className="font-display text-[19px] font-bold">{t({ ar: "دليل البدء السريع", en: "Quick-start guide", fr: "Démarrage rapide" })}</h2>
              <ol className="mt-3 space-y-2.5">
                {quickGuide.map((s, i) => (
                  <li key={s.en} className="flex gap-3 text-[14px] font-semibold">
                    <span className="grid size-6 shrink-0 place-items-center bg-ink text-[12px] text-sun" dir="ltr">{i + 1}</span>
                    {t(s)}
                  </li>
                ))}
              </ol>
            </div>
            <div className="border border-rule p-5">
              <MessageCircle className="size-6 text-ink" aria-hidden />
              <h2 className="mt-2 font-display text-[19px] font-bold text-ink">{t({ ar: "لم تجد إجابتك؟", en: "Still need help?", fr: "Besoin d'aide ?" })}</h2>
              <p className="mt-1 text-[14px] text-muted">{t({ ar: "فريق الدعم يرد خلال يوم عمل.", en: "Our support team replies within one working day.", fr: "Réponse sous un jour ouvré." })}</p>
              <div className="mt-4">
                <ButtonLink href="/contact">{t({ ar: "راسل الدعم", en: "Contact support", fr: "Contacter le support" })}</ButtonLink>
              </div>
            </div>
          </aside>
        </div>
      </Page>
    </>
  );
}
