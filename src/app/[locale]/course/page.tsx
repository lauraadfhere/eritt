import type { Metadata } from "next";
import { BookOpen, Clock, MessagesSquare } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Search } from "lucide-react";
import { Breadcrumbs, Page, Section } from "@/components/ui";
import { Markdown } from "@/components/learn/Markdown";
import { course, courseUnits } from "@/lib/course";
import { localize } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/course">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "المنهج الكامل", en: "Full English course", fr: "Cours d'anglais complet" }) };
}

// Hand-drawn motif per unit theme — stroke art matching the hero drawings.
const UNIT_ART: Record<number, React.ReactNode> = {
  1: ( // greetings — speech bubbles
    <>
      <path d="M4 4h11v8H8l-4 3V4Z" />
      <path d="M13 9h7v6h-3l-2.5 2.2V15h-1.5" />
    </>
  ),
  2: ( // routines — alarm clock
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l3 2M5 3l2.5 2.5M19 3l-2.5 2.5" />
    </>
  ),
  3: ( // family — two figures
    <>
      <circle cx="8" cy="8" r="3" />
      <path d="M2.5 20a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9.5" r="2.4" />
      <path d="M14.5 20a4.4 4.4 0 0 1 6.5-3.9" />
    </>
  ),
  4: ( // food & shopping — basket
    <>
      <path d="M4 9h16l-1.6 10a2 2 0 0 1-2 1.7H7.6a2 2 0 0 1-2-1.7L4 9Z" />
      <path d="M8 9l4-6 4 6M9.5 13v4M14.5 13v4" />
    </>
  ),
  5: ( // places — map pin over rooftops
    <>
      <path d="M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
      <path d="M12 21c-4.5-4.3-7-7.4-7-10.8a7 7 0 0 1 14 0C19 13.6 16.5 16.7 12 21Z" />
    </>
  ),
  6: ( // past — rewind clock
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5" />
      <path d="M3.5 3.5v5h5M12 8.5V12l3 2" />
    </>
  ),
  7: ( // travel — paper plane + dotted trail
    <>
      <path d="M3 11.5 21 4l-6.5 16.5-3.2-6.3L3 11.5Z" />
      <path d="M11.3 14.2 21 4" />
      <path d="M3.5 17c1 .8 2.4.8 3.4 0" strokeDasharray="1.5 2.5" />
    </>
  ),
  8: ( // health — heart + pulse
    <>
      <path d="M12 20.5S4 15.5 4 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z" />
      <path d="M7 12h2.5l1.5-3 2.5 5 1.5-2H19" />
    </>
  ),
  9: ( // work — briefcase
    <>
      <rect x="3.5" y="7.5" width="17" height="12" rx="2" />
      <path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3.5 12.5h17" />
    </>
  ),
  10: ( // tech — smartphone + spark
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M10.5 6h3M12 18h.01" />
      <path d="M19 4.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" />
    </>
  ),
};

// Hand-drawn ink decorations for the course hero — a beaming smile and an
// old scholar bent over his book.
function SmileArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <circle cx="40" cy="42" r="24" />
      <path d="M30 36 q2 -3 4 0" />
      <path d="M46 36 q2 -3 4 0" />
      <path d="M29 48 q11 9 22 0" />
      <path d="M14 14 l0 6 M11 17 l6 0" />
      <path d="M66 10 l0 7 M62.5 13.5 l7 0" />
      <path d="M8 52 q3 3 0 6" />
    </svg>
  );
}

function ScholarArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {/* bald head with side tufts */}
      <path d="M30 30 a18 18 0 0 1 36 0 v8 a18 14 0 0 1 -36 0 z" />
      <path d="M30 30 q-3 2 -2 6 M66 30 q3 2 2 6" />
      {/* round spectacles */}
      <circle cx="40" cy="34" r="6.5" />
      <circle cx="56" cy="34" r="6.5" />
      <path d="M46.5 34 h3" />
      <path d="M33.5 33 l-5 -2 M62.5 33 l5 -2" />
      {/* nose + moustache + smile */}
      <path d="M48 38 v5" />
      <path d="M40 48 q4 2.5 8 0 q4 2.5 8 0" />
      {/* shoulders */}
      <path d="M26 84 q4 -14 22 -14 q18 0 22 14" />
      {/* open book */}
      <path d="M24 84 q12 -7 24 -3 q12 -4 24 3 v-16 q-12 -7 -24 -3 q-12 -4 -24 3 z" />
      <path d="M48 81 v-16" />
      <path d="M30 71 q8 -3.5 14 -1.5 M52 69.5 q8 -2.5 14 1.5" />
      {/* thinking dots */}
      <circle cx="80" cy="22" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="87" cy="15" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function UnitArt({ n, className = "" }: { n: number; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {UNIT_ART[n] ?? UNIT_ART[1]}
    </svg>
  );
}

// Mango-style accent cycle: green → blue → yellow → red.
const ACCENTS = [
  {
    border: "border-emerald-500/80 hover:border-emerald-400",
    badge: "bg-emerald-500",
    text: "text-emerald-400",
    chip: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
    fold: "fill-emerald-500",
  },
  {
    border: "border-sky-500/80 hover:border-sky-400",
    badge: "bg-sky-500",
    text: "text-sky-400",
    chip: "border-sky-400/40 bg-sky-400/10 text-sky-300",
    fold: "fill-sky-500",
  },
  {
    border: "border-sun/80 hover:border-sun",
    badge: "bg-sun",
    text: "text-sun",
    chip: "border-sun/40 bg-sun/10 text-sun",
    fold: "fill-sun",
  },
  {
    border: "border-red-500/80 hover:border-red-400",
    badge: "bg-red-500",
    text: "text-red-400",
    chip: "border-red-400/40 bg-red-400/10 text-red-300",
    fold: "fill-red-500",
  },
];

// Rough study time from unit content: vocab drills + expression practice + task work.
function estimateMinutes(u: (typeof courseUnits)[number]) {
  const m = u.vocabulary.length * 1.5 + u.expressions.length * 2.5 + u.objectives.length * 6 + 25;
  return Math.max(30, Math.round(m / 5) * 5);
}
function formatMinutes(m: number, t: ReturnType<typeof localize>) {
  if (m < 60) return `≈ ${m} ${t({ ar: "د", en: "min", fr: "min" })}`;
  const h = Math.floor(m / 60), r = m % 60;
  return `≈ ${h}${t({ ar: "س", en: "h", fr: "h" })}${r ? ` ${r}` : ""}`;
}

export default async function CoursePage({ params, searchParams }: PageProps<"/[locale]/course">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const q = String(sp.q ?? "").trim().toLowerCase();
  const level = String(sp.level ?? "");

  const rows = courseUnits.filter((u) => {
    const hay = [u.title, u.grammar, u.speakingFocus, ...u.vocabulary.map((v) => v.term)].join(" ").toLowerCase();
    return (!q || hay.includes(q)) && (!level || u.cefr === level);
  });

  return (
    <>
      {/* Clean yellow hero — flows straight from the site header, ink arts flanking */}
      <section className="bg-sun text-ink">
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 pb-12 pt-9 text-center">
          <SmileArt className="pointer-events-none absolute -start-2 top-6 hidden w-20 text-ink sm:block md:w-24" />
          <ScholarArt className="pointer-events-none absolute -end-4 top-4 hidden w-28 text-ink sm:block md:w-32" />
          <h1 className="font-display text-4xl font-bold text-balance sm:text-[2.6rem]">
            {t({ ar: "المنهج الكامل", en: "Full English course", fr: "Cours d'anglais complet" })}
          </h1>
          <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-ink/75">
            {t({
              ar: `${course.unitCount} وحدات من A1 إلى A2+ — كل وحدة فيها أهداف، مفردات، قاعدة، عبارات، مهام متدرجة، مشروع صغير، تحقق ذاتي، وأنشطة مهارات مصاحبة.`,
              en: `${course.unitCount} units from A1 to A2+. Every unit includes objectives, vocabulary, a grammar focus, real expressions, graded tasks (A→C), a mini project, a self-check, and companion skill activities.`,
              fr: `${course.unitCount} unités de A1 à A2+. Chaque unité comprend objectifs, vocabulaire, point de grammaire, expressions, tâches graduées, mini-projet et auto-évaluation.`,
            })}
          </p>
          <form action={`/${locale}/course`} role="search" className="mt-7 flex h-14 w-full max-w-md overflow-hidden bg-white shadow-[0_10px_24px_-12px_rgba(20,20,20,0.35)]">
            <label className="sr-only" htmlFor="course-search">
              {t({ ar: "ابحث في المنهج", en: "Search the course", fr: "Rechercher dans le cours" })}
            </label>
            <input
              id="course-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder={t({ ar: "ابحث: عائلة، سفر، زمن الماضي…", en: "Search: family, travel, past simple…", fr: "Rechercher : famille, voyage, passé…" })}
              className="h-full min-w-0 flex-1 bg-transparent px-4 text-[15px] text-ink outline-none placeholder:text-muted"
            />
            {level && <input type="hidden" name="level" value={level} />}
            <button type="submit" className="grid w-14 place-items-center bg-ink text-sun transition hover:bg-[#2a2a2a]" aria-label={t({ ar: "بحث", en: "Search", fr: "Rechercher" })}>
              <Search className="size-5" aria-hidden />
            </button>
          </form>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label={t({ ar: "تصفية حسب المستوى", en: "Filter by level", fr: "Filtrer par niveau" })}>
            {["", "A1", "A2", "B1", "B2"].map((l) => {
              const qs = new URLSearchParams();
              if (q) qs.set("q", q);
              if (l) qs.set("level", l);
              const active = level === l;
              return (
                <Link
                  key={l || "all"}
                  href={`/course${qs.size ? `?${qs}` : ""}`}
                  aria-current={active ? "true" : undefined}
                  className={`px-3.5 py-1.5 text-[13px] font-bold transition ${
                    active ? "bg-ink text-sun" : "bg-white/55 text-ink hover:bg-white"
                  }`}
                >
                  {l || t({ ar: "الكل", en: "All", fr: "Tout" })}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <Breadcrumbs
        items={[
          { label: t({ ar: "الرئيسية", en: "Home", fr: "Accueil" }), href: "/" },
          { label: t({ ar: "المنهج", en: "Course", fr: "Cours" }) },
        ]}
      />
      <Page>
        <Section
          title={t({ ar: "كل الوحدات", en: "All units", fr: "Toutes les unités" })}
          description={t({ ar: `${rows.length} وحدة`, en: `${rows.length} units`, fr: `${rows.length} unités` })}
        >
          <div className="mb-5 flex flex-wrap gap-1.5">
            {["A1", "A2"].map((l) => (
              <Link
                key={l}
                href={level === l ? `/course${q ? `?q=${q}` : ""}` : `/course?level=${l}${q ? `&q=${q}` : ""}`}
                aria-pressed={level === l}
                className={`px-2.5 py-1 text-[13px] ${level === l ? "bg-chrome text-white" : "bg-panel-head text-text hover:bg-rule"}`}
              >
                {l}
              </Link>
            ))}
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((u) => {
              const a = ACCENTS[(u.n - 1) % ACCENTS.length];
              return (
                <li key={u.slug}>
                  <Link
                    href={`/course/${u.slug}`}
                    className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-ink p-5 transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-16px_rgba(20,20,20,0.6)] ${a.border}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className={`grid size-11 shrink-0 place-items-center rounded-full ${a.badge}`}>
                        <UnitArt n={u.n} className="size-6 text-ink" />
                      </span>
                      <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white/80" dir="ltr">
                        {u.cefr} · {String(u.n).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-medium text-white" lang="en">
                      {u.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/55" lang="en">
                      {u.grammar}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${a.chip}`} dir="ltr">
                        <Clock className="size-3" aria-hidden />
                        {formatMinutes(estimateMinutes(u), t)}
                      </span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${a.chip}`}>
                        <BookOpen className="size-3" aria-hidden />
                        {u.vocabulary.length} {t({ ar: "كلمة", en: "words", fr: "mots" })}
                      </span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${a.chip}`}>
                        <MessagesSquare className="size-3" aria-hidden />
                        {u.expressions.length} {t({ ar: "عبارة", en: "phrases", fr: "expressions" })}
                      </span>
                    </div>
                    <p className={`mt-auto pt-5 text-[13px] font-bold text-white underline decoration-white/40 underline-offset-4 transition group-hover:decoration-current ${a.text}`}>
                      {t({ ar: "استكشف الوحدة", en: "Explore the unit", fr: "Explorer l'unité" })}
                    </p>
                    <svg aria-hidden viewBox="0 0 18 18" className={`absolute bottom-0 end-0 size-4 ${a.fold}`}>
                      <path d="M18 0 L18 18 L0 18 Z" />
                    </svg>
                  </Link>
                </li>
              );
            })}
          </ol>
        </Section>

        {course.howToUseMd && (
          <Section title={t({ ar: "كيف تستعمل هذا المنهج", en: "How to use this course", fr: "Comment utiliser ce cours" })}>
            <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
              <Markdown source={course.howToUseMd} />
            </div>
          </Section>
        )}
      </Page>
    </>
  );
}
