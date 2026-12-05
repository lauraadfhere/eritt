import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, DataTable, Page, Panel, ProgressBar, StatGrid } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { requireSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { lessonById, LEVELS, lessons } from "@/lib/library";
import { progressFor, reviewCounts, summarize } from "@/lib/learn/data";
import { Query, list } from "@/lib/db";
import type { Placement, Submission } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/progress">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "تقدّمي", en: "My progress", fr: "Mes progrès" }) };
}

export default async function ProgressPage({ params }: PageProps<"/[locale]/progress">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await requireSession();
  const id = session.active.$id;
  const [progress, reviews, submissions, placements] = await Promise.all([
    progressFor(id),
    reviewCounts(id),
    list<Submission>("submissions", [Query.equal("profileId", id), Query.orderDesc("$createdAt"), Query.limit(20)]),
    list<Placement>("placements", [Query.equal("profileId", id), Query.orderDesc("$createdAt"), Query.limit(5)]),
  ]);
  const stats = summarize(progress);
  const completed = new Set(progress.filter((p) => p.status === "completed").map((p) => p.lessonId));
  const weak = progress.flatMap((p) => p.weakItems.map((w) => ({ lesson: p.lessonId, item: w }))).slice(0, 8);
  const date = (s: string) => new Date(s).toLocaleDateString(locale);

  return (
    <>
      <HeroBanner
        title={t({ ar: "تقدّمي", en: "My progress", fr: "Mes progrès" })}
        description={t({ ar: "ما أنجزته، ونتائجك، وما يستحق المراجعة.", en: "What you have done, your results, and what deserves review.", fr: "Ce que vous avez fait, vos résultats et ce qu'il faut revoir." })}
      />
      <LearnShell active="/progress">
      <Page>
        <StatGrid
          items={[
            { label: t({ ar: "دروس مكتملة", en: "Lessons completed", fr: "Leçons terminées" }), value: `${stats.completed}` , note: t({ ar: `${stats.started} قيد التقدّم`, en: `${stats.started} in progress`, fr: `${stats.started} en cours` }) },
            { label: t({ ar: "متوسط النتيجة", en: "Average score", fr: "Score moyen" }), value: stats.completed ? `${stats.avgScore}%` : "—" },
            { label: t({ ar: "وقت التعلّم", en: "Learning time", fr: "Temps d'apprentissage" }), value: t({ ar: `${stats.minutes} د`, en: `${stats.minutes} min`, fr: `${stats.minutes} min` }) },
            { label: t({ ar: "كلمات متقنة", en: "Words mastered", fr: "Mots maîtrisés" }), value: `${reviews.mastered} / ${reviews.total}` },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={t({ ar: "التقدّم حسب المستوى", en: "Progress by level", fr: "Progrès par niveau" })}>
            <div className="space-y-4">
              {LEVELS.map((level) => {
                const inLevel = lessons.filter((l) => l.level === level);
                if (!inLevel.length) return null;
                const n = inLevel.filter((l) => completed.has(l.id)).length;
                return <ProgressBar key={level} value={(n / inLevel.length) * 100} label={`${level} · ${n}/${inLevel.length}`} />;
              })}
            </div>
            {placements.length > 0 && (
              <p className="mt-5 text-[13px] text-muted">
                {t({ ar: "آخر اختبار تحديد مستوى", en: "Latest placement test", fr: "Dernier test de niveau" })}: {placements[0].level} ({placements[0].score}/{placements[0].total}) · {date(placements[0].$createdAt)}
              </p>
            )}
          </Panel>
          <Panel title={t({ ar: "نقاط تحتاج مراجعة", en: "Points to review", fr: "Points à revoir" })}>
            {weak.length === 0 ? (
              <p className="text-[14px] text-muted">{t({ ar: "لا أخطاء مسجّلة في التحقق الختامي.", en: "No exit-check mistakes recorded.", fr: "Aucune erreur enregistrée." })}</p>
            ) : (
              <ul className="space-y-2 text-[14px]" lang="en" dir="ltr">
                {weak.map((w, i) => (
                  <li key={i} className="flex gap-3">
                    <Link href={`/practice?lesson=${w.lesson}`} className="w-10 shrink-0 font-semibold text-link">{w.lesson}</Link>
                    <span>{w.item.replace(/\*/g, "")}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <Panel title={t({ ar: "سجل الدروس", en: "Lesson history", fr: "Historique" })}>
          <DataTable
            columns={[t({ ar: "الدرس", en: "Lesson", fr: "Leçon" }), t({ ar: "الحالة", en: "Status", fr: "Statut" }), t({ ar: "النتيجة", en: "Score", fr: "Score" }), t({ ar: "المحاولات", en: "Attempts", fr: "Essais" }), t({ ar: "آخر نشاط", en: "Last activity", fr: "Dernière activité" })]}
            empty={t({ ar: "لم تبدأ أي درس بعد.", en: "You have not started a lesson yet.", fr: "Aucune leçon commencée." })}
            rows={progress
              .sort((a, b) => b.$updatedAt.localeCompare(a.$updatedAt))
              .map((p) => {
                const l = lessonById(p.lessonId);
                return [
                  l ? <Link key="l" href={`/lessons/${l.slug}`} className="text-link hover:underline" lang="en">{l.id} · {l.title}</Link> : p.lessonId,
                  p.status === "completed" ? <Badge key="s" tone="brand">{t({ ar: "مكتمل", en: "Completed", fr: "Terminée" })}</Badge> : <Badge key="s" tone="green">{t({ ar: `الخطوة ${p.step}`, en: `Step ${p.step}`, fr: `Étape ${p.step}` })}</Badge>,
                  p.score === null ? "—" : `${Math.round(p.score * 100)}%`,
                  String(p.attempts),
                  date(p.$updatedAt),
                ];
              })}
          />
        </Panel>

        <Panel title={t({ ar: "أعمالي المرسلة", en: "Work I sent", fr: "Travaux envoyés" })}>
          <DataTable
            columns={[t({ ar: "الدرس", en: "Lesson", fr: "Leçon" }), t({ ar: "النوع", en: "Type", fr: "Type" }), t({ ar: "التقييم", en: "Grade", fr: "Note" }), t({ ar: "ملاحظة الأستاذ", en: "Teacher note", fr: "Remarque" })]}
            empty={t({ ar: "أرسل كتابتك أو تحدّثك من خطوتي ٥ و٦ في أي درس.", en: "Send your writing or speaking from steps 5 and 6 of any lesson.", fr: "Envoyez vos productions depuis les étapes 5 et 6." })}
            rows={submissions.map((s) => [
              s.lessonId,
              s.kind,
              s.status === "reviewed" ? `${s.grade}/100` : <Badge key="p" tone="warn">{t({ ar: "بانتظار الأستاذ", en: "Awaiting teacher", fr: "En attente" })}</Badge>,
              s.feedback ?? "—",
            ])}
          />
        </Panel>
      </Page>
      </LearnShell>
    </>
  );
}
