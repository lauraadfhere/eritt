import type { Metadata } from "next";
import { Badge, Callout, DataTable, Page, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { can, canGrant, isRole, ROLE_KEYS, ROLES } from "@/lib/rbac";
import { localize, pick } from "@/lib/content/types";
import { setUserRole, setUserStatus } from "@/lib/actions/roles";
import { Query } from "@/lib/db";
import { createAdminClient } from "@/lib/appwrite/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/users">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "المستخدمون والأدوار", en: "Users and roles", fr: "Utilisateurs et rôles" }) };
}

// Mask-by-default for PII in staff UIs (ERITTROLES §14.3).
const mask = (email: string) => email.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => `${a}${"•".repeat(Math.min(6, b.length))}${c}`);

export default async function UsersPage({ params, searchParams }: PageProps<"/[locale]/admin/users">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("account.lookup.limited");
  const q = String(sp.q ?? "").trim().slice(0, 80);
  const canManage = can(session.user.roles, "role.grant.global");
  const { users } = createAdminClient();
  const res = await users.list({ queries: [Query.orderDesc("$createdAt"), Query.limit(50)], search: q || undefined });
  const grantable = ROLE_KEYS.filter((r) => canGrant(session.user.roles, r));

  return (
    <>
      <HeroBanner
        title={t({ ar: "المستخدمون والأدوار", en: "Users and roles", fr: "Utilisateurs et rôles" })}
        description={t({ ar: `${res.total} حساب. كل منح أو سحب لدور يُسجَّل في سجل التدقيق.`, en: `${res.total} accounts. Every role grant or removal is written to the audit log.`, fr: `${res.total} comptes. Chaque attribution est journalisée.` })}
        search={{ action: `/${locale}/admin/users`, placeholder: t({ ar: "ابحث بالاسم أو البريد…", en: "Search by name or email…", fr: "Rechercher par nom ou e-mail…" }), defaultValue: q, submit: t({ ar: "بحث", en: "Search", fr: "Rechercher" }) }}
      />
      <AreaNav area="admin" active="/admin/users" />
      <Page>
        {sp.updated && <Callout tone="success">{t({ ar: "حُدّث الحساب.", en: "Account updated.", fr: "Compte mis à jour." })}</Callout>}
        {sp.error && <Callout tone="danger">{t({ ar: "غير مسموح: لا يمكن تعديل حسابك أو منح دور أعلى من صلاحيتك.", en: "Not allowed: you cannot change your own account or grant a role above your level.", fr: "Non autorisé." })}</Callout>}
        {!canManage && <Callout tone="note">{t({ ar: "عرض محدود: وكلاء الدعم لا يغيّرون الأدوار.", en: "Limited view: support agents cannot change roles.", fr: "Vue limitée : le support ne modifie pas les rôles." })}</Callout>}
        <DataTable
          columns={[t({ ar: "الحساب", en: "Account", fr: "Compte" }), t({ ar: "الأدوار", en: "Roles", fr: "Rôles" }), t({ ar: "الحالة", en: "Status", fr: "Statut" }), ...(canManage ? [t({ ar: "إجراءات", en: "Actions", fr: "Actions" })] : [])]}
          empty={t({ ar: "لا نتائج.", en: "No results.", fr: "Aucun résultat." })}
          rows={res.users.map((u) => {
            const roles = u.labels.filter(isRole);
            const self = u.$id === session.user.id;
            return [
              <div key="a">
                <p className="font-medium">{u.name || "—"}</p>
                <p className="text-[12px] text-muted" dir="ltr">{q && u.email.toLowerCase() === q.toLowerCase() ? u.email : mask(u.email)}</p>
              </div>,
              <div key="r" className="flex flex-wrap gap-1">
                {(roles.length ? roles : ["learner" as const]).map((r) => <Badge key={r} tone={ROLES[r].staff ? "accent" : "muted"}>{pick(locale, ROLES[r].name)}</Badge>)}
              </div>,
              u.status ? <Badge key="s" tone="brand">{t({ ar: "نشط", en: "Active", fr: "Actif" })}</Badge> : <Badge key="s" tone="danger">{t({ ar: "موقوف", en: "Suspended", fr: "Suspendu" })}</Badge>,
              ...(canManage
                ? [
                    self ? (
                      <span key="x" className="text-[12px] text-muted">{t({ ar: "حسابك", en: "Your account", fr: "Votre compte" })}</span>
                    ) : (
                      <div key="x" className="flex flex-wrap items-end gap-2">
                        <form action={setUserRole} className="flex items-center gap-1.5">
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="userId" value={u.$id} />
                          <input type="hidden" name="q" value={q} />
                          <label className="sr-only" htmlFor={`role-${u.$id}`}>{t({ ar: "الدور", en: "Role", fr: "Rôle" })}</label>
                          <select id={`role-${u.$id}`} name="role" className="min-h-8 border border-[#b5b5b5] bg-white px-2 text-[13px]">
                            {grantable.map((r) => <option key={r} value={r}>{pick(locale, ROLES[r].name)}</option>)}
                          </select>
                          <Submit size="sm" variant="dark" name="grant" value="1">{t({ ar: "امنح", en: "Grant", fr: "Accorder" })}</Submit>
                          <Submit size="sm" variant="secondary" name="grant" value="0">{t({ ar: "اسحب", en: "Remove", fr: "Retirer" })}</Submit>
                        </form>
                        <form action={setUserStatus}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="userId" value={u.$id} />
                          <input type="hidden" name="q" value={q} />
                          <input type="hidden" name="enable" value={u.status ? "0" : "1"} />
                          <Submit size="sm" variant={u.status ? "danger" : "primary"}>{u.status ? t({ ar: "أوقف", en: "Suspend", fr: "Suspendre" }) : t({ ar: "أعد التفعيل", en: "Restore", fr: "Rétablir" })}</Submit>
                        </form>
                      </div>
                    ),
                  ]
                : []),
            ];
          })}
        />
      </Page>
    </>
  );
}
