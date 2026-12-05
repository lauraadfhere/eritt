import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { DataTable, Page, Panel, StatGrid } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { lessons } from "@/lib/library";
import { Query, count, list } from "@/lib/db";
import { createAdminClient } from "@/lib/appwrite/server";
import { daysAgoIso } from "@/lib/time";
import type { AuditLog, LessonProgress } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "الإدارة", en: "Administration", fr: "Administration" }) };
}

export default async function AdminPage({ params }: PageProps<"/[locale]/admin">) {
  const { locale } = await params;
  const t = localize(locale);
  await requirePermission("analytics.agg");
  const weekAgo = daysAgoIso(7);
  const { users } = createAdminClient();
  const [userList, completions, activeLearners, openTickets, openReports, pendingRoles, pendingDsr, reviewQueue, certs, flaggedAi, recent] = await Promise.all([
    users.list({ queries: [Query.limit(1)] }),
    count("lesson_progress", [Query.equal("status", "completed")]),
    count("profiles", [Query.greaterThan("lastActiveAt", weekAgo)]),
    count("tickets", [Query.notEqual("status", "resolved")]),
    count("reports", [Query.equal("status", ["open", "escalated"])]),
    count("role_requests", [Query.equal("status", "pending")]),
    count("data_requests", [Query.equal("status", "pending")]),
    count("content_items", [Query.equal("status", "in_review")]),
    count("certificates", [Query.equal("status", "valid")]),
    count("ai_logs", [Query.equal("flagged", true)]),
    list<AuditLog>("audit_logs", [Query.orderDesc("$createdAt"), Query.limit(12)]),
  ]);
  const progress = await list<LessonProgress>("lesson_progress", [Query.equal("status", "completed"), Query.orderDesc("completedAt"), Query.limit(500)]);
  const byLesson = lessons
    .map((l) => {
      const rows = progress.filter((p) => p.lessonId === l.id);
      return { l, n: rows.length, avg: rows.length ? Math.round((rows.reduce((a, p) => a + (p.score ?? 0), 0) / rows.length) * 100) : null };
    })
    .sort((a, b) => b.n - a.n)
    .slice(0, 8);

  const queue = [
    { href: "/admin/support", label: t({ ar: "تذاكر مفتوحة", en: "Open tickets", fr: "Tickets ouverts" }), n: openTickets },
    { href: "/admin/support", label: t({ ar: "بلاغات تنتظر", en: "Reports waiting", fr: "Signalements" }), n: openReports },
    { href: "/admin/requests", label: t({ ar: "طلبات أدوار", en: "Role requests", fr: "Demandes de rôle" }), n: pendingRoles },
    { href: "/admin/privacy", label: t({ ar: "طلبات بيانات", en: "Data requests", fr: "Demandes de données" }), n: pendingDsr },
    { href: "/studio?status=in_review", label: t({ ar: "دروس قيد المراجعة", en: "Lessons in review", fr: "Leçons en relecture" }), n: reviewQueue },
  ];

  return (
    <>
      <HeroBanner title={t({ ar: "نظرة عامة على المنصة", en: "Platform overview", fr: "Vue d'ensemble" })} description={t({ ar: "أرقام مجمّعة دون بيانات شخصية.", en: "Aggregate figures, no personal data.", fr: "Chiffres agrégés, sans données personnelles." })} />
      <AreaNav area="admin" active="/admin" />
      <Page>
        <StatGrid
          items={[
            { label: t({ ar: "الحسابات", en: "Accounts", fr: "Comptes" }), value: String(userList.total) },
            { label: t({ ar: "متعلمون نشطون (٧ أيام)", en: "Active learners (7 days)", fr: "Apprenants actifs (7 j)" }), value: String(activeLearners) },
            { label: t({ ar: "دروس مكتملة", en: "Lessons completed", fr: "Leçons terminées" }), value: String(completions) },
            { label: t({ ar: "شهادات سارية", en: "Valid certificates", fr: "Certificats valides" }), value: String(certs) },
          ]}
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={t({ ar: "ما ينتظر قراراً", en: "Waiting for a decision", fr: "En attente de décision" })}>
            <ul className="divide-y divide-rule border-y border-rule bg-white text-[14px]">
              {queue.map((q) => (
                <li key={q.label} className="flex items-center justify-between px-3 py-2.5">
                  <Link href={q.href} className="text-link hover:underline">{q.label}</Link>
                  <span className={`font-semibold ${q.n ? "text-text" : "text-muted"}`}>{q.n}</span>
                </li>
              ))}
              <li className="flex items-center justify-between px-3 py-2.5">
                <span>{t({ ar: "ردود ذكاء اصطناعي مُبلّغ عنها", en: "Flagged AI replies", fr: "Réponses IA signalées" })}</span>
                <span className="font-semibold">{flaggedAi}</span>
              </li>
            </ul>
          </Panel>
          <Panel title={t({ ar: "الدروس الأكثر إتماماً", en: "Most completed lessons", fr: "Leçons les plus terminées" })}>
            <DataTable
              columns={[t({ ar: "الدرس", en: "Lesson", fr: "Leçon" }), t({ ar: "الإتمامات", en: "Completions", fr: "Terminées" }), t({ ar: "المتوسط", en: "Average", fr: "Moyenne" })]}
              rows={byLesson.map(({ l, n, avg }) => [<span key="l" lang="en">{l.id} · {l.title}</span>, String(n), avg === null ? "—" : `${avg}%`])}
            />
          </Panel>
        </div>
        <Panel title={t({ ar: "آخر الأحداث", en: "Latest events", fr: "Derniers événements" })} aside={<Link href="/admin/audit" className="text-[13px] text-link hover:underline">{t({ ar: "سجل التدقيق", en: "Audit log", fr: "Journal" })}</Link>}>
          <DataTable
            columns={[t({ ar: "الوقت", en: "Time", fr: "Heure" }), t({ ar: "الإجراء", en: "Action", fr: "Action" }), t({ ar: "الهدف", en: "Target", fr: "Cible" })]}
            empty={t({ ar: "لا أحداث بعد.", en: "No events yet.", fr: "Aucun événement." })}
            rows={recent.map((r) => [new Date(r.$createdAt).toLocaleString(locale), <code key="a" className="text-[13px]">{r.action}</code>, `${r.targetType ?? ""} ${r.targetId ?? ""}`])}
          />
        </Panel>
      </Page>
    </>
  );
}
