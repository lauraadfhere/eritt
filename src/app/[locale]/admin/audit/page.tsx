import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { DataTable, Page } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { Query, listWithTotal } from "@/lib/db";
import type { AuditLog } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/audit">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "سجل التدقيق", en: "Audit log", fr: "Journal d'audit" }) };
}

const PAGE = 50;

export default async function AuditPage({ params, searchParams }: PageProps<"/[locale]/admin/audit">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  await requirePermission("audit.read");
  const page = Math.max(1, Number(sp.page) || 1);
  const action = String(sp.action ?? "").trim().slice(0, 60);
  const { rows, total } = await listWithTotal<AuditLog>("audit_logs", [
    ...(action ? [Query.startsWith("action", action)] : []),
    Query.orderDesc("$createdAt"),
    Query.limit(PAGE),
    Query.offset((page - 1) * PAGE),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const href = (p: number) => `/admin/audit?page=${p}${action ? `&action=${encodeURIComponent(action)}` : ""}`;

  return (
    <>
      <HeroBanner
        title={t({ ar: "سجل التدقيق", en: "Audit log", fr: "Journal d'audit" })}
        description={t({ ar: `${total} حدثاً. كل منح للأدوار والإصدار والحذف يُسجَّل هنا.`, en: `${total} events. Every role grant, issuance and deletion is recorded here.`, fr: `${total} événements.` })}
        search={{ action: `/${locale}/admin/audit`, placeholder: t({ ar: "تصفية بالإجراء: role., cert., dsr.", en: "Filter by action: role., cert., dsr.", fr: "Filtrer : role., cert., dsr." }), defaultValue: action, submit: t({ ar: "تصفية", en: "Filter", fr: "Filtrer" }) }}
      />
      <AreaNav area="admin" active="/admin/audit" />
      <Page>
        <DataTable
          columns={[t({ ar: "الوقت", en: "Time", fr: "Heure" }), t({ ar: "الفاعل", en: "Actor", fr: "Acteur" }), t({ ar: "الإجراء", en: "Action", fr: "Action" }), t({ ar: "الهدف", en: "Target", fr: "Cible" }), t({ ar: "التفاصيل", en: "Details", fr: "Détails" })]}
          empty={t({ ar: "لا أحداث.", en: "No events.", fr: "Aucun événement." })}
          rows={rows.map((r) => [
            new Date(r.$createdAt).toLocaleString(locale),
            <code key="a" className="text-[12px]">{r.actorId}</code>,
            <code key="b" className="text-[13px] font-semibold">{r.action}</code>,
            <span key="c" className="text-[12px]">{r.targetType} <code>{r.targetId}</code></span>,
            <code key="d" className="block max-w-80 truncate text-[12px] text-muted" title={r.details ?? ""}>{r.details}</code>,
          ])}
        />
        <nav aria-label="Pagination" className="flex items-center justify-between text-[14px]">
          {page > 1 ? <Link href={href(page - 1)} className="text-link underline">{t({ ar: "السابق", en: "Previous", fr: "Précédent" })}</Link> : <span />}
          <span className="text-muted">{page} / {pages}</span>
          {page < pages ? <Link href={href(page + 1)} className="text-link underline">{t({ ar: "التالي", en: "Next", fr: "Suivant" })}</Link> : <span />}
        </nav>
      </Page>
    </>
  );
}
