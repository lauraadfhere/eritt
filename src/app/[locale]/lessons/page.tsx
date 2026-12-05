import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, Breadcrumbs, EmptyState, Page, Section } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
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

  return (
    <>
      <HeroBanner
        title={t({ ar: "مكتبة الدروس", en: "Lesson library", fr: "Bibliothèque de leçons" })}
        description={t({
          ar: `${lessons.length} درساً كاملاً من الحياة الجزائرية، من A1 إلى B2، لكل منها ثماني خطوات: تهيئة، حوار، قاعدة، تمارين، تحدّث، كتابة، محادثة، وتحقق ختامي.`,
          en: `${lessons.length} complete lessons from Algerian life, A1 to B2. Each has eight steps: warm-up, dialogue, language focus, practice, speaking, writing, conversation and an exit check.`,
          fr: `${lessons.length} leçons complètes tirées de la vie algérienne, de A1 à B2, en huit étapes chacune.`,
        })}
        search={{
          action: `/${locale}/lessons`,
          placeholder: t({ ar: "ابحث: مقهى، صيدلية، مقابلة…", en: "Search: café, pharmacy, interview…", fr: "Rechercher : café, pharmacie…" }),
          defaultValue: q,
          submit: t({ ar: "بحث", en: "Search", fr: "Rechercher" }),
        }}
      />
      <Breadcrumbs items={[{ label: t({ ar: "الرئيسية", en: "Home", fr: "Accueil" }), href: "/" }, { label: t({ ar: "الدروس", en: "Lessons", fr: "Leçons" }) }]} />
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
    </>
  );
}
