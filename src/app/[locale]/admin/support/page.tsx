import type { Metadata } from "next";
import { Badge, EmptyState, Page, Panel, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { can } from "@/lib/rbac";
import { localize } from "@/lib/content/types";
import { updateReport, updateTicket } from "@/lib/actions/roles";
import { Query, list } from "@/lib/db";
import type { Report, Ticket } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/support">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "الدعم والإشراف", en: "Support and moderation", fr: "Support et modération" }) };
}

const priorityTone = { urgent: "danger", high: "warn", normal: "muted", low: "muted" } as const;

export default async function SupportPage({ params }: PageProps<"/[locale]/admin/support">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await requirePermission("support.ticket.handle", "report.triage");
  const roles = session.user.roles;
  const [tickets, reports] = await Promise.all([
    can(roles, "support.ticket.handle") ? list<Ticket>("tickets", [Query.notEqual("status", "resolved"), Query.orderAsc("$createdAt"), Query.limit(50)]) : Promise.resolve([]),
    can(roles, "report.triage") ? list<Report>("reports", [Query.equal("status", ["open", "escalated"]), Query.orderAsc("$createdAt"), Query.limit(50)]) : Promise.resolve([]),
  ]);
  const hidden = (f: { id: string }) => (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={f.id} />
    </>
  );

  return (
    <>
      <HeroBanner title={t({ ar: "الدعم والإشراف", en: "Support and moderation", fr: "Support et modération" })} description={t({ ar: "بلاغات سلامة الأطفال تُصعَّد تلقائياً وتظهر أولاً.", en: "Child-safety reports are escalated automatically and shown first.", fr: "Les signalements de sécurité des enfants sont escaladés automatiquement." })} />
      <AreaNav area="admin" active="/admin/support" />
      <Page>
        {can(roles, "report.triage") && (
          <Panel title={t({ ar: `بلاغات (${reports.length})`, en: `Reports (${reports.length})`, fr: `Signalements (${reports.length})` })}>
            {reports.length === 0 ? (
              <EmptyState>{t({ ar: "لا بلاغات مفتوحة.", en: "No open reports.", fr: "Aucun signalement." })}</EmptyState>
            ) : (
              <ul className="space-y-3">
                {[...reports].sort((a, b) => Number(b.reason === "child_safety") - Number(a.reason === "child_safety")).map((r) => (
                  <li key={r.$id} className="flex flex-wrap items-start justify-between gap-4 border border-rule bg-white p-4">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-[14px] font-semibold">
                        <Badge tone={r.reason === "child_safety" ? "danger" : "warn"}>{r.reason}</Badge>
                        {r.targetType} · <span dir="ltr">{r.targetId}</span>
                        {r.status === "escalated" && <Badge tone="danger">{t({ ar: "مُصعَّد", en: "Escalated", fr: "Escaladé" })}</Badge>}
                      </p>
                      {r.details && <p className="mt-2 text-[14px] text-muted">{r.details}</p>}
                      <p className="mt-1 text-[12px] text-muted">{new Date(r.$createdAt).toLocaleString(locale)}</p>
                    </div>
                    <form action={updateReport} className="flex flex-wrap gap-2">
                      {hidden({ id: r.$id })}
                      <Submit size="sm" variant="dark" name="status" value="actioned">{t({ ar: "عولج", en: "Actioned", fr: "Traité" })}</Submit>
                      <Submit size="sm" variant="secondary" name="status" value="dismissed">{t({ ar: "تجاهل", en: "Dismiss", fr: "Rejeter" })}</Submit>
                      {r.status !== "escalated" && <Submit size="sm" variant="danger" name="status" value="escalated">{t({ ar: "صعّد", en: "Escalate", fr: "Escalader" })}</Submit>}
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        {can(roles, "support.ticket.handle") && (
          <Panel title={t({ ar: `تذاكر (${tickets.length})`, en: `Tickets (${tickets.length})`, fr: `Tickets (${tickets.length})` })}>
            {tickets.length === 0 ? (
              <EmptyState>{t({ ar: "لا تذاكر مفتوحة.", en: "No open tickets.", fr: "Aucun ticket ouvert." })}</EmptyState>
            ) : (
              <ul className="space-y-3">
                {tickets.map((tk) => (
                  <li key={tk.$id} className="border border-rule bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                        {tk.priority && <Badge tone={priorityTone[tk.priority]}>{tk.priority}</Badge>}
                        <Badge>{tk.topic}</Badge>
                        {tk.subject}
                      </p>
                      <span className="text-[12px] text-muted">{tk.name ?? ""} · <span dir="ltr">{tk.email}</span> · {new Date(tk.$createdAt).toLocaleString(locale)}</span>
                    </div>
                    <p className="mt-2 text-[14px] whitespace-pre-wrap">{tk.body}</p>
                    <form action={updateTicket} className="mt-3 flex flex-wrap items-center gap-2">
                      {hidden({ id: tk.$id })}
                      {tk.email && <a href={`mailto:${tk.email}?subject=${encodeURIComponent(`Re: ${tk.subject}`)}`} className="text-[13px] text-link underline">{t({ ar: "رد بالبريد", en: "Reply by email", fr: "Répondre" })}</a>}
                      <Submit size="sm" variant="secondary" name="status" value="pending">{t({ ar: "قيد المعالجة", en: "Pending", fr: "En cours" })}</Submit>
                      <Submit size="sm" name="status" value="resolved">{t({ ar: "حُلّت", en: "Resolved", fr: "Résolu" })}</Submit>
                      {tk.status === "pending" && <Badge tone="warn">{t({ ar: "قيد المعالجة", en: "Pending", fr: "En cours" })}</Badge>}
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </Page>
    </>
  );
}
