import type { Metadata } from "next";
import { Check, Lock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ButtonLink, Page, PageHeader } from "@/components/ui";
import { cefrLevels, skills } from "@/lib/content/pages";
import { courseUnits } from "@/lib/course";
import { lessonsForLevel } from "@/lib/library";
import { progressFor } from "@/lib/learn/data";
import { getSession } from "@/lib/session";
import { safe } from "@/lib/db";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/levels">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "المستويات والمنهج", en: "Levels and curriculum", fr: "Niveaux et programme" }) };
}

// §4.6 — CEFR levels A1–C1: what you can do, units and lessons per level,
// the seven skills, and a progress bar per level for signed-in learners.
export default async function LevelsPage({ params }: PageProps<"/[locale]/levels">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await getSession();
  const rows = session ? await safe(() => progressFor(session.active.$id), []) : [];
  const done = new Set(rows.filter((r) => r.status === "completed").map((r) => r.lessonId));
  const current = session?.active.cefrCurrent ?? null;

  return (
    <>
      <PageHeader
        title={t({ ar: "المستويات والمنهج", en: "Levels and curriculum", fr: "Niveaux et programme" })}
        subtitle={t({ ar: "إطار CEFR الأوروبي من A1 إلى C1 — الوحدات والدروس والمهارات في كل مستوى.", en: "The European CEFR scale from A1 to C1 — units, lessons and skills at every level.", fr: "L'échelle CECRL de A1 à C1 — unités, leçons et compétences par niveau." })}
      />
      <Page>
        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "المهارات السبع", en: "The seven skills", fr: "Les sept compétences" })}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {skills.map((s) => (
              <li key={s.en} className="border border-ink/15 bg-sun-soft px-4 py-2 text-[14px] font-semibold text-ink">{t(s)}</li>
            ))}
          </ul>
        </section>

        <ol className="space-y-5">
          {cefrLevels.map((lvl) => {
            const lessons = lessonsForLevel(lvl.level);
            const units = courseUnits.filter((u) => u.cefr.startsWith(lvl.level));
            const available = lessons.filter((l) => l.available);
            const completed = lessons.filter((l) => done.has(l.id)).length;
            const pct = lessons.length ? Math.round((completed / lessons.length) * 100) : 0;
            const soon = lessons.length === 0 && units.length === 0;
            const isCurrent = current === lvl.level;
            return (
              <li key={lvl.level} className={`grid gap-6 border p-6 md:grid-cols-[120px_minmax(0,1fr)_220px] ${isCurrent ? "border-ink bg-sun-soft" : "border-rule bg-white"}`}>
                <div>
                  <span className={`grid size-20 place-items-center font-display text-[30px] font-bold ${soon ? "bg-panel text-muted" : "bg-sun text-ink"}`} dir="ltr">
                    {lvl.level}
                  </span>
                  {isCurrent && <p className="mt-2 text-[12px] font-bold uppercase tracking-wider text-ink">{t({ ar: "مستواك", en: "Your level", fr: "Votre niveau" })}</p>}
                </div>
                <div>
                  <h3 className="font-display text-[22px] font-bold text-ink">{t(lvl.name)}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{t(lvl.can)}</p>
                  {soon ? (
                    <p className="mt-4 inline-flex items-center gap-2 text-[14px] font-semibold text-muted">
                      <Lock className="size-4" aria-hidden />
                      {t({ ar: "قريبًا — المرحلة 3 من خطة الإطلاق", en: "Coming soon — launch phase 3", fr: "Bientôt — phase 3 du lancement" })}
                    </p>
                  ) : (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {units.slice(0, 6).map((u) => (
                        <li key={u.slug}>
                          <Link href={`/course/${u.slug}`} className="block border border-rule bg-white px-3 py-1.5 text-[13px] font-semibold text-ink hover:border-ink" lang="en">
                            {u.n}. {u.title}
                          </Link>
                        </li>
                      ))}
                      {available.slice(0, 4).map((l) => (
                        <li key={l.id}>
                          <Link href={`/lessons/${l.slug}`} className="inline-flex items-center gap-1.5 border border-rule bg-white px-3 py-1.5 text-[13px] font-semibold text-ink hover:border-ink" lang="en">
                            {done.has(l.id) && <Check className="size-3.5 text-brand" aria-hidden />}
                            {l.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex flex-col justify-between gap-4">
                  <dl className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-panel p-2.5">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">{t({ ar: "وحدات", en: "Units", fr: "Unités" })}</dt>
                      <dd className="font-display text-[22px] font-bold text-ink">{units.length}</dd>
                    </div>
                    <div className="bg-panel p-2.5">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">{t({ ar: "دروس", en: "Lessons", fr: "Leçons" })}</dt>
                      <dd className="font-display text-[22px] font-bold text-ink">{lessons.length}</dd>
                    </div>
                  </dl>
                  {session && !soon && (
                    <div>
                      <div className="flex justify-between text-[12px] font-semibold text-muted">
                        <span>{t({ ar: "تقدّمك", en: "Your progress", fr: "Progression" })}</span>
                        <span dir="ltr">{pct}%</span>
                      </div>
                      <div className="mt-1.5 h-2 bg-panel" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full bg-ink" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                  {!soon && (
                    <Link href={`/lessons?level=${lvl.level}`} className="text-[14px] font-bold text-link hover:underline">
                      {t({ ar: "كل دروس المستوى ←", en: "All lessons at this level →", fr: "Toutes les leçons →" })}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/setup/placement">{t({ ar: "اختبر مستواك", en: "Test your level", fr: "Testez votre niveau" })}</ButtonLink>
          <ButtonLink href="/course" variant="secondary">{t({ ar: "المنهج الكامل", en: "Full course", fr: "Cours complet" })}</ButtonLink>
        </div>
      </Page>
    </>
  );
}
