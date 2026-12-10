import type { Metadata } from "next";
import { Lock, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Breadcrumbs, EmptyState, Page, Section } from "@/components/ui";
import { InkSplash } from "@/components/shell/MarketingHero";
import { lessonIndex, lessons, LEVELS, paths, tracks } from "@/lib/library";
import { localize } from "@/lib/content/types";
import { getSession } from "@/lib/session";
import { progressFor } from "@/lib/learn/data";
import { safe } from "@/lib/db";

export async function generateMetadata({ params }: PageProps<"/[locale]/lessons">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "مكتبة الدروس", en: "Lesson library", fr: "Bibliothèque de leçons" }) };
}

export default async function LessonsPage({ params, searchParams }: PageProps<"/[locale]/lessons">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const q = String(sp.q ?? "").trim().toLowerCase();
  const level = String(sp.level ?? "");
  const track = String(sp.track ?? "");
  const session = await getSession();
  const done = new Map((session ? await safe(() => progressFor(session.active.$id), []) : []).map((p) => [p.lessonId, p.status]));

  const rows = lessonIndex.filter((e) => {
    const full = lessons.find((l) => l.id === e.id);
    const hay = [e.title, e.track, full?.localContext, ...(full?.vocabulary.map((v) => v.en) ?? [])].join(" ").toLowerCase();
    return (!q || hay.includes(q)) && (!level || e.cefr.includes(level)) && (!track || e.track === track);
  });

  const filterLink = (key: string, value: string, label: string, active: boolean) => {
    const next = new URLSearchParams({ ...(q && { q }), ...(level && { level }), ...(track && { track }) });
    if (active) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    return (
      <Link key={value} href={`/lessons${qs ? `?${qs}` : ""}`} aria-pressed={active} className={`px-2.5 py-1 text-[13px] ${active ? "bg-chrome text-white" : "bg-panel-head text-text hover:bg-rule"}`}>
        {label}
      </Link>
    );
  };

  const stats: { value: string; label: string }[] = [
    { value: String(lessons.length), label: t({ ar: "درساً كاملاً", en: "full lessons", fr: "leçons" }) },
    { value: "A1–B2", label: t({ ar: "مستويات CEFR", en: "CEFR levels", fr: "niveaux CECRL" }) },
    { value: "8", label: t({ ar: "خطوات في الدرس", en: "steps per lesson", fr: "étapes par leçon" }) },
  ];

  return (
    <>
      {/* Special hero: clean sun band — display title with a hand-drawn blue underline, stats, then search (members) or CTAs (guests) */}
      <section className="relative overflow-hidden bg-sun text-ink">
        <InkSplash className="pointer-events-none absolute -start-10 top-8 w-48 -rotate-6 text-ink/10" />
        <InkSplash className="pointer-events-none absolute -end-8 bottom-6 w-56 rotate-[170deg] text-ink/10" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-10 text-center sm:py-14">
          <h1 className="font-display text-balance text-[2rem] font-medium leading-[1.12] tracking-tight sm:text-[2.6rem]">
            {t({ ar: "مكتبة الدروس", en: "Lesson library", fr: "Bibliothèque de leçons" })}
          </h1>
          <svg aria-hidden viewBox="0 0 220 14" className="mt-2.5 h-3 w-56 -rotate-1 text-link" fill="none" stroke="currentColor" strokeLinecap="round">
            <path d="M4 8 C 40 3, 80 11, 112 7 S 180 4, 216 8" strokeWidth="3.4" />
            <path d="M14 11.5 C 60 8.5, 140 12.5, 206 10.5" strokeWidth="2" opacity="0.45" />
          </svg>
          <p className="mt-4 max-w-2xl text-pretty text-[0.95rem] leading-relaxed text-ink/75 sm:text-lg">
            {t({
              ar: "دروس قصيرة من الحياة الجزائرية اليومية، لكل منها ثماني خطوات: تهيئة، حوار، قاعدة، تمارين، تحدّث، كتابة، محادثة، وتحقق ختامي.",
              en: "Short lessons from everyday Algerian life, each with eight steps: warm-up, dialogue, language focus, practice, speaking, writing, conversation and an exit check.",
              fr: "Courtes leçons tirées de la vie algérienne, en huit étapes chacune : échauffement, dialogue, grammaire, exercices, oral, écrit, conversation et bilan.",
            })}
          </p>
          <dl className="mt-6 flex items-center justify-center gap-7 sm:gap-10">
            {stats.map((s, i) => (
              <div key={s.label} className={`text-center ${i > 0 ? "border-s border-ink/15 ps-7 sm:ps-10" : ""}`}>
                <dd className="font-display text-[26px] font-bold leading-none">{s.value}</dd>
                <dt className="mt-1 text-[12px] font-semibold text-ink/60">{s.label}</dt>
              </div>
            ))}
          </dl>
          {session ? (
            <form action={`/${locale}/lessons`} role="search" className="mt-8 flex h-14 w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-[0_8px_28px_-10px_rgba(20,20,20,0.35)]">
              <label className="sr-only" htmlFor="library-search">
                {t({ ar: "ابحث في الدروس", en: "Search lessons", fr: "Rechercher des leçons" })}
              </label>
              <input
                id="library-search"
                name="q"
                type="search"
                defaultValue={q}
                placeholder={t({ ar: "ابحث: مقهى، صيدلية، مقابلة…", en: "Search: café, pharmacy, interview…", fr: "Rechercher : café, pharmacie…" })}
                className="h-full min-w-0 flex-1 bg-transparent px-5 text-[15px] text-text outline-none placeholder:text-[#767676]"
              />
              <button type="submit" className="grid w-14 place-items-center bg-ink text-sun transition hover:bg-[#2a2a2a]" aria-label={t({ ar: "بحث", en: "Search", fr: "Rechercher" })}>
                <Search className="size-5" aria-hidden />
              </button>
            </form>
          ) : (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              <Link
                href="/login?next=/lessons"
                className="inline-flex items-center gap-2 rounded-md bg-ink px-6 py-3 font-sans text-[15px] font-bold uppercase tracking-wide text-sun shadow-[0_6px_16px_-6px_rgba(20,20,20,0.35)] transition hover:bg-[#2a2a2a]"
              >
                <Lock className="size-4" aria-hidden />
                {t({ ar: "سجّل الدخول للمتابعة", en: "Log in to continue", fr: "Connexion pour continuer" })}
              </Link>
              <Link href="/register" className="inline-flex items-center gap-2 border-b-2 border-ink/40 pb-1 font-sans text-[15px] font-bold text-ink transition-colors hover:border-ink">
                {t({ ar: "أو أنشئ حساباً مجانياً", en: "or create a free account", fr: "ou créez un compte gratuit" })}
              </Link>
            </div>
          )}
        </div>
      </section>
      <Breadcrumbs items={[{ label: t({ ar: "الرئيسية", en: "Home", fr: "Accueil" }), href: "/" }, { label: t({ ar: "الدروس", en: "Lessons", fr: "Leçons" }) }]} />

      {session ? (
        <Page>
          <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="space-y-6">
              <div>
                <h2 className="text-[13px] font-semibold text-muted">{t({ ar: "المستوى", en: "Level", fr: "Niveau" })}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">{LEVELS.map((l) => filterLink("level", l, l, level === l))}</div>
              </div>
              <div>
                <h2 className="text-[13px] font-semibold text-muted">{t({ ar: "المسار", en: "Track", fr: "Filière" })}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">{tracks.map((tr) => filterLink("track", tr, tr, track === tr))}</div>
              </div>
              <div>
                <h2 className="text-[13px] font-semibold text-muted">{t({ ar: "مسارات التعلّم", en: "Learning paths", fr: "Parcours" })}</h2>
                <ul className="mt-2 space-y-1 text-[14px]">
                  {paths.map((p) => (
                    <li key={p.id}>
                      <Link href={`/path#${p.id}`} className="text-link hover:underline" lang="en">
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <Section
              title={t({ ar: "كل الدروس", en: "All lessons", fr: "Toutes les leçons" })}
              description={t({ ar: `${rows.length} نتيجة`, en: `${rows.length} results`, fr: `${rows.length} résultats` })}
            >
              {rows.length === 0 ? (
                <EmptyState action={<Link href="/lessons" className="text-link underline">{t({ ar: "امسح المرشحات", en: "Clear filters", fr: "Effacer les filtres" })}</Link>}>
                  {t({ ar: "لا يوجد درس يطابق بحثك.", en: "No lesson matches your search.", fr: "Aucune leçon ne correspond." })}
                </EmptyState>
              ) : (
                <ol className="divide-y divide-rule border-y border-rule">
                  {rows.map((e) => {
                    const full = lessons.find((l) => l.id === e.id);
                    const status = done.get(e.id);
                    return (
                      <li key={e.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 py-4">
                        <span className="w-10 shrink-0 pt-0.5 text-[13px] font-semibold text-muted" dir="ltr">
                          {e.id}
                        </span>
                        <div className="min-w-0 flex-1">
                          {e.available && e.slug ? (
                            <Link href={`/lessons/${e.slug}`} className="text-[17px] font-medium text-link hover:underline" lang="en">
                              {e.title}
                            </Link>
                          ) : (
                            <span className="text-[17px] font-medium text-muted" lang="en">
                              {e.title}
                            </span>
                          )}
                          {full && (
                            <p className="mt-1 text-[13px] text-muted" lang="en">
                              {full.localContext} · {full.minutes} min · {full.vocabulary.slice(0, 4).map((v) => v.en).join(", ")}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone="info">{e.cefr}</Badge>
                          <Badge>{e.track}</Badge>
                          {!e.available && <Badge tone="warn">{t({ ar: "قيد الإعداد", en: "In preparation", fr: "En préparation" })}</Badge>}
                          {status === "completed" && <Badge tone="brand">{t({ ar: "مكتمل", en: "Completed", fr: "Terminée" })}</Badge>}
                          {status === "started" && <Badge tone="green">{t({ ar: "بدأته", en: "Started", fr: "Commencée" })}</Badge>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </Section>
          </div>
        </Page>
      ) : (
        <Page narrow>
          <section className="relative">
            {/* Blurred teaser of real lessons behind the gate */}
            <ol className="pointer-events-none select-none divide-y divide-rule border-y border-rule blur-[3px]" aria-hidden>
              {lessonIndex.slice(0, 4).map((e) => {
                const full = lessons.find((l) => l.id === e.id);
                return (
                  <li key={e.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 py-4">
                    <span className="w-10 shrink-0 pt-0.5 text-[13px] font-semibold text-muted" dir="ltr">
                      {e.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="text-[17px] font-medium text-link" lang="en">
                        {e.title}
                      </span>
                      {full && (
                        <p className="mt-1 text-[13px] text-muted" lang="en">
                          {full.localContext} · {full.minutes} min · {full.vocabulary.slice(0, 4).map((v) => v.en).join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="info">{e.cefr}</Badge>
                      <Badge>{e.track}</Badge>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="absolute inset-0 grid place-items-center px-4">
              <div className="w-full max-w-md rounded-2xl border border-ink/10 bg-white p-7 text-center shadow-[0_1px_2px_rgba(20,20,20,0.06),0_24px_48px_-20px_rgba(20,20,20,0.35)]">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sun text-ink shadow-[0_10px_20px_-8px_rgba(255,221,0,0.7)]">
                  <Lock className="size-5" aria-hidden />
                </span>
                <h2 className="mt-4 font-sans text-xl font-bold text-ink">
                  {t({ ar: "سجّل الدخول لفتح المكتبة", en: "Sign in to unlock the library", fr: "Connectez-vous pour ouvrir la bibliothèque" })}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">
                  {t({
                    ar: `كل الدروس الـ${lessons.length} — مع التمارين وتتبّع التقدّم — متاحة لأصحاب الحسابات.`,
                    en: `All ${lessons.length} lessons — with exercises and progress tracking — are available to members.`,
                    fr: `Les ${lessons.length} leçons — avec exercices et suivi — sont réservées aux membres.`,
                  })}
                </p>
                <div className="mt-6 grid gap-2.5">
                  <Link
                    href="/login?next=/lessons"
                    className="grid min-h-12 place-items-center rounded-xl bg-ink font-sans text-[15px] font-bold text-sun shadow-[0_10px_24px_-10px_rgba(20,20,20,0.5)] transition hover:bg-[#2a2a2a]"
                  >
                    {t({ ar: "تسجيل الدخول", en: "Log in", fr: "Connexion" })}
                  </Link>
                  <Link
                    href="/register"
                    className="grid min-h-12 place-items-center rounded-xl border-2 border-ink font-sans text-[15px] font-bold text-ink transition hover:bg-ink hover:text-sun"
                  >
                    {t({ ar: "أنشئ حساباً مجانياً", en: "Create a free account", fr: "Créer un compte gratuit" })}
                  </Link>
                </div>
                <p className="mt-4 text-[12px] text-muted">
                  {t({ ar: "التسجيل مجاني ويستغرق دقيقة.", en: "Free — takes about a minute.", fr: "Gratuit — une minute suffit." })}
                </p>
              </div>
            </div>
          </section>
        </Page>
      )}
    </>
  );
}
