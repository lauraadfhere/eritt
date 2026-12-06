import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs, ButtonLink, Page } from "@/components/ui";
import { ageStages } from "@/lib/content/pages";
import { lessons } from "@/lib/library";
import { localize, pick } from "@/lib/content/types";

const find = (slug: string) => ageStages.find((s) => s.slug === slug);

export function generateStaticParams() {
  return ageStages.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/ages/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const stage = find(slug);
  return stage ? { title: pick(locale, stage.name) } : {};
}

// §4.4 — goals, lesson count, duration, a free sample lesson, level steps.
export default async function AgeStagePage({ params }: PageProps<"/[locale]/ages/[slug]">) {
  const { locale, slug } = await params;
  const stage = find(slug);
  if (!stage) notFound();
  const t = localize(locale);
  const matched = lessons.filter((l) => l.ageStages.some((a) => stage.match.some((m) => a.includes(m))));
  const sample = matched[0] ?? lessons[0];
  const minutes = matched.reduce((n, l) => n + (l.minutes || 0), 0);

  return (
    <>
      <section className="bg-sun text-ink">
        <div className="mx-auto max-w-[1200px] px-6 pb-12 pt-9">
          <span className="bg-ink px-3 py-1 font-display text-[15px] font-bold text-sun" dir="ltr">{stage.ages}</span>
          <h1 className="mt-4 font-hand text-[3rem] leading-tight sm:text-[3.6rem]">{t(stage.name)}</h1>
          <p className="mt-2 max-w-2xl text-[17px] leading-relaxed text-ink/75">{t(stage.tagline)}</p>
          <dl className="mt-7 grid max-w-xl grid-cols-3 gap-3">
            {[
              [t({ ar: "دروس", en: "Lessons", fr: "Leçons" }), String(matched.length)],
              [t({ ar: "أسابيع", en: "Weeks", fr: "Semaines" }), String(stage.weeks)],
              [t({ ar: "دقائق محتوى", en: "Minutes", fr: "Minutes" }), String(minutes)],
            ].map(([k, v]) => (
              <div key={k} className="bg-white/60 p-3">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-ink/60">{k}</dt>
                <dd className="font-display text-[26px] font-bold" dir="ltr">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Page>
        <Breadcrumbs items={[{ label: t({ ar: "حسب العمر", en: "By age", fr: "Par âge" }), href: "/ages" }, { label: t(stage.name) }]} />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-10">
            <section>
              <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "الأهداف", en: "Goals", fr: "Objectifs" })}</h2>
              <ul className="mt-4 space-y-3">
                {stage.goals.map((g) => (
                  <li key={g.en} className="flex items-start gap-3 text-[16px] text-text">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center bg-sun text-ink"><Check className="size-4" aria-hidden /></span>
                    {t(g)}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "مستويات التقدم", en: "Progress levels", fr: "Niveaux de progression" })}</h2>
              <ol className="mt-4 flex flex-wrap items-center gap-2">
                {stage.levels.map((lvl, i) => (
                  <li key={lvl} className="flex items-center gap-2">
                    <span className="bg-ink px-4 py-2 font-display text-[17px] font-bold text-sun" dir="ltr">{lvl}</span>
                    {i < stage.levels.length - 1 && <span className="h-0.5 w-8 bg-ink/30" aria-hidden />}
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "دروس هذا المسار", en: "Lessons in this path", fr: "Leçons du parcours" })}</h2>
              {matched.length === 0 ? (
                <p className="mt-3 text-[15px] text-muted">{t({ ar: "الدروس قيد الإعداد. ابدأ بالمسار العام في الأثناء.", en: "Lessons are being prepared. Start with the general path meanwhile.", fr: "Leçons en préparation. Commencez par le parcours général." })}</p>
              ) : (
                <ul className="mt-4 divide-y divide-rule border-y border-rule">
                  {matched.map((l) => (
                    <li key={l.id}>
                      <Link href={`/lessons/${l.slug}`} className="flex items-center justify-between gap-4 py-3.5 hover:bg-panel">
                        <span className="font-semibold text-ink" lang="en">{l.id} · {l.title}</span>
                        <span className="shrink-0 text-[13px] text-muted" dir="ltr">{l.cefr} · {l.duration}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="h-fit bg-ink p-6 text-white">
            <p className="text-[12px] font-bold uppercase tracking-widest text-sun">{t({ ar: "درس مجاني", en: "Free sample lesson", fr: "Leçon gratuite" })}</p>
            <h2 className="mt-3 font-display text-[22px] font-bold leading-snug" lang="en">{sample.title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-white/70">{sample.localContext}</p>
            <div className="mt-5 flex flex-col gap-2">
              <Link href={`/lessons/${sample.slug}`} className="bg-sun px-4 py-3 text-center text-[15px] font-bold text-ink hover:bg-sun-deep">
                {t({ ar: "جرّب الدرس", en: "Try the lesson", fr: "Essayer la leçon" })}
              </Link>
              <ButtonLink href="/register" variant="secondary">{t({ ar: "ابدأ هذا المسار", en: "Start this path", fr: "Commencer ce parcours" })}</ButtonLink>
            </div>
          </aside>
        </div>
      </Page>
    </>
  );
}
