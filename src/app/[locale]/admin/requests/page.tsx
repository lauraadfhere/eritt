import type { Metadata } from "next";
import { Badge, EmptyState, Page, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { isRole, ROLES } from "@/lib/rbac";
import { localize, pick } from "@/lib/content/types";
import { decideRoleRequest } from "@/lib/actions/roles";
import { Query, list } from "@/lib/db";
import type { RoleRequest } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/requests">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "طلبات الأدوار", en: "Role requests", fr: "Demandes de rôle" }) };
}

export default async function RequestsPage({ params }: PageProps<"/[locale]/admin/requests">) {
  const { locale } = await params;
  const t = localize(locale);
  await requirePermission("role.grant.global");
  const [pending, decided] = await Promise.all([
    list<RoleRequest>("role_requests", [Query.equal("status", "pending"), Query.orderAsc("$createdAt"), Query.limit(50)]),
    list<RoleRequest>("role_requests", [Query.notEqual("status", "pending"), Query.orderDesc("$updatedAt"), Query.limit(15)]),
  ]);
  const name = (r: string) => (isRole(r) ? pick(locale, ROLES[r].name) : r);

  return (
    <>
      <HeroBanner title={t({ ar: "طلبات الأدوار", en: "Role requests", fr: "Demandes de rôle" })} description={t({ ar: "التحقق من الأساتذة والمدرّسين والمؤلفين قبل منحهم الدور (W08).", en: "Verify teachers, tutors and authors before granting the role (W08).", fr: "Vérifier enseignants, tuteurs et auteurs avant d'accorder le rôle." })} />
      <AreaNav area="admin" active="/admin/requests" />
      <Page>
        {pending.length === 0 ? (
          <EmptyState>{t({ ar: "لا طلبات معلّقة.", en: "No pending requests.", fr: "Aucune demande en attente." })}</EmptyState>
        ) : (
          <ul className="space-y-4">
            {pending.map((r) => (
              <li key={r.$id} className="grid gap-4 border border-rule bg-white p-4 lg:grid-cols-[1fr_360px]">
                <div>
                  <p className="text-[16px] font-semibold">{r.userName ?? r.userId} <Badge tone="accent">{name(r.role)}</Badge></p>
                  <p className="mt-1 text-[12px] text-muted">{new Date(r.$createdAt).toLocaleString(locale)}</p>
                  <p className="mt-3 text-[14px] whitespace-pre-wrap">{r.evidence || t({ ar: "لم يُرفق أي تعريف.", en: "No details provided.", fr: "Aucun détail fourni." })}</p>
                </div>
                <form action={decideRoleRequest} className="space-y-3">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={r.$id} />
                  <label className="block text-[13px] font-medium">
                    {t({ ar: "ملاحظة للمتقدّم", en: "Note to the applicant", fr: "Note au demandeur" })}
                    <textarea name="note" rows={2} className="mt-1 block w-full border border-[#b5b5b5] px-2 py-1.5 text-[14px]" />
                  </label>
                  <div className="flex gap-2">
                    <Submit size="sm" name="decision" value="approve">{t({ ar: "وافق وامنح الدور", en: "Approve and grant", fr: "Approuver" })}</Submit>
                    <Submit size="sm" variant="secondary" name="decision" value="reject">{t({ ar: "ارفض", en: "Reject", fr: "Refuser" })}</Submit>
                  </div>
                </form>
              </li>
            ))}
          </ul>
        )}
        {decided.length > 0 && (
          <ul className="divide-y divide-rule border-y border-rule text-[14px]">
            {decided.map((r) => (
              <li key={r.$id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>{r.userName ?? r.userId} · {name(r.role)}</span>
                <Badge tone={r.status === "approved" ? "brand" : "danger"}>{r.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
