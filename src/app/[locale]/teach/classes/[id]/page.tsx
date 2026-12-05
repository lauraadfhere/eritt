import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge, Breadcrumbs, Callout, DataTable, Field, Page, Panel, Select, Submit, TextArea } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { archiveClass, createAssignment, removeLearner } from "@/lib/actions/roles";
import { lessons, slugForId } from "@/lib/library";
import { Query, get, list } from "@/lib/db";
import { daysAgoMs } from "@/lib/time";
import type { Assignment, ClassRow, LessonProgress, Profile } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/teach/classes/[id]">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "القسم", en: "Class", fr: "Classe" }) };
}

export default async function ClassPage({ params, searchParams }: PageProps<"/[locale]/teach/classes/[id]">) {
  const { locale, id } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("class.manage");
  const klass = await get<ClassRow>("classes", id);
  // ABAC: progress.read.class only for the class owner.
  if (!klass || klass.teacherId !== session.user.id) notFound();

  const [learners, assignments, progress] = await Promise.all([
    Promise.all(klass.learnerIds.map((l) => get<Profile>("profiles", l))),
    list<Assignment>("assignments", [Query.equal("classId", klass.$id), Query.orderDesc("$createdAt"), Query.limit(50)]),
    klass.learnerIds.length ? list<LessonProgress>("lesson_progress", [Query.equal("profileId", klass.learnerIds), Query.limit(2000)]) : Promise.resolve([]),
  ]);
  const roster = learners.filter((l): l is NonNullable<typeof l> => Boolean(l));
  const cell = (pid: string, lessonId: string) => progress.find((p) => p.profileId === pid && p.lessonId === lessonId);
  const weekAgo = daysAgoMs(7);

  return (
    <>
      <HeroBanner title={klass.name} description={`${t({ ar: "رمز الانضمام", en: "Join code", fr: "Code" })}: ${klass.joinCode} · ${roster.length} ${t({ ar: "متعلم", en: "learners", fr: "élèves" })}${klass.level ? ` · ${klass.level}` : ""}`}>
        <form action={archiveClass}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={klass.$id} />
          <Submit variant="secondary" size="sm">{klass.archived ? t({ ar: "استعادة القسم", en: "Restore class", fr: "Restaurer" }) : t({ ar: "أرشفة القسم", en: "Archive class", fr: "Archiver" })}</Submit>
        </form>
      </HeroBanner>
      <AreaNav area="teach" active="/teach" context={klass.name} />
      <Breadcrumbs items={[{ label: t({ ar: "أقسامي", en: "My classes", fr: "Mes classes" }), href: "/teach" }, { label: klass.name }]} />
      <Page>
        {sp.assigned && <Callout tone="success">{t({ ar: "أُرسل الواجب وأُشعر المتعلمون.", en: "Assignment sent and learners notified.", fr: "Devoir envoyé, élèves notifiés." })}</Callout>}
        {sp.error && <Callout tone="warn">{t({ ar: "اختر درساً منشوراً.", en: "Choose a published lesson.", fr: "Choisissez une leçon publiée." })}</Callout>}

        <Panel title={t({ ar: "سجل الدرجات", en: "Gradebook", fr: "Carnet de notes" })}>
          {roster.length === 0 ? (
            <p className="text-[14px] text-muted">{t({ ar: `شارك الرمز ${klass.joinCode} مع متعلميك ليظهروا هنا.`, en: `Share the code ${klass.joinCode} with your learners and they will appear here.`, fr: `Partagez le code ${klass.joinCode} avec vos élèves.` })}</p>
          ) : (
            <DataTable
              columns={[t({ ar: "المتعلم", en: "Learner", fr: "Élève" }), t({ ar: "المستوى", en: "Level", fr: "Niveau" }), ...assignments.slice(0, 6).map((a) => a.lessonId), t({ ar: "آخر نشاط", en: "Last active", fr: "Dernière activité" }), ""]}
              rows={roster.map((l) => {
                const inactive = !l.lastActiveAt || new Date(l.lastActiveAt).getTime() < weekAgo;
                return [
                  <span key="n" className="font-medium">{l.name}</span>,
                  l.cefrCurrent ?? "—",
                  ...assignments.slice(0, 6).map((a) => {
                    const c = cell(l.$id, a.lessonId);
                    return c?.status === "completed" ? <Badge key={a.$id} tone={(c.score ?? 0) < 0.6 ? "warn" : "brand"}>{Math.round((c.score ?? 0) * 100)}%</Badge> : c ? <Badge key={a.$id} tone="green">{c.step}/8</Badge> : <span key={a.$id} className="text-muted">—</span>;
                  }),
                  inactive ? <Badge key="a" tone="danger">{t({ ar: "غير نشط ٧ أيام", en: "Inactive 7 days", fr: "Inactif 7 j" })}</Badge> : new Date(l.lastActiveAt!).toLocaleDateString(locale),
                  <form key="r" action={removeLearner}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={klass.$id} />
                    <input type="hidden" name="learner" value={l.$id} />
                    <button type="submit" className="text-[13px] text-danger underline">{t({ ar: "إزالة", en: "Remove", fr: "Retirer" })}</button>
                  </form>,
                ];
              })}
            />
          )}
        </Panel>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Panel title={t({ ar: "واجب جديد", en: "New assignment", fr: "Nouveau devoir" })}>
            <form action={createAssignment} className="space-y-4">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="classId" value={klass.$id} />
              <Select label={t({ ar: "الدرس", en: "Lesson", fr: "Leçon" })} name="lessonId" options={lessons.map((l) => ({ value: l.id, label: `${l.id} · ${l.title} (${l.cefr})` }))} />
              <Field label={t({ ar: "العنوان", en: "Title", fr: "Titre" })} name="title" maxLength={140} placeholder={t({ ar: "واجب الأسبوع ١", en: "Week 1 homework", fr: "Devoir semaine 1" })} />
              <Field label={t({ ar: "آخر أجل", en: "Due date", fr: "Échéance" })} name="dueAt" type="date" />
              <TextArea label={t({ ar: "تعليمات", en: "Instructions", fr: "Consignes" })} name="instructions" rows={3} />
              <Submit>{t({ ar: "أرسل الواجب", en: "Assign", fr: "Assigner" })}</Submit>
            </form>
          </Panel>
          <Panel title={t({ ar: "الواجبات", en: "Assignments", fr: "Devoirs" })}>
            <DataTable
              columns={[t({ ar: "العنوان", en: "Title", fr: "Titre" }), t({ ar: "الدرس", en: "Lesson", fr: "Leçon" }), t({ ar: "الأجل", en: "Due", fr: "Échéance" }), t({ ar: "أنجزه", en: "Done", fr: "Faits" })]}
              empty={t({ ar: "لا واجبات بعد.", en: "No assignments yet.", fr: "Aucun devoir." })}
              rows={assignments.map((a) => [
                a.title,
                <a key="l" href={`/${locale}/lessons/${slugForId(a.lessonId) ?? ""}`} className="text-link hover:underline">{a.lessonId}</a>,
                a.dueAt ? new Date(a.dueAt).toLocaleDateString(locale) : "—",
                `${roster.filter((l) => cell(l.$id, a.lessonId)?.status === "completed").length}/${roster.length}`,
              ])}
            />
          </Panel>
        </div>
      </Page>
    </>
  );
}
