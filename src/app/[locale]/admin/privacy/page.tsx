import type { Metadata } from "next";
import { Badge, DataTable, Page, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { handleDataRequest } from "@/lib/actions/roles";
import { Query, list } from "@/lib/db";
import type { DataRequest } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/privacy">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "طلبات البيانات", en: "Data requests", fr: "Demandes de données" }) };
}

export default async function PrivacyAdminPage({ params }: PageProps<"/[locale]/admin/privacy">) {
  const { locale } = await params;
  const t = localize(locale);
  await requirePermission("dsr.handle");
  const requests = await list<DataRequest>("data_requests", [Query.orderDesc("$createdAt"), Query.limit(100)]);
  const due = (iso: string) => new Date(new Date(iso).getTime() + 30 * 86_400_000).toLocaleDateString(locale);

  return (
    <>
      <HeroBanner title={t({ ar: "طلبات البيانات", en: "Data requests", fr: "Demandes de données" })} description={t({ ar: "طلبات الحذف تُعالج خلال ٣٠ يوماً: يُعطَّل الحساب وتُجهَّل البيانات الشخصية (W09).", en: "Deletion requests are handled within 30 days: the account is disabled and personal data anonymised (W09).", fr: "Suppressions traitées sous 30 jours : compte désactivé et données anonymisées." })} />
      <AreaNav area="admin" active="/admin/privacy" />
      <Page>
        <DataTable
          columns={[t({ ar: "المستخدم", en: "User", fr: "Utilisateur" }), t({ ar: "النوع", en: "Type", fr: "Type" }), t({ ar: "الحالة", en: "Status", fr: "Statut" }), t({ ar: "الأجل", en: "Due", fr: "Échéance" }), ""]}
          empty={t({ ar: "لا طلبات.", en: "No requests.", fr: "Aucune demande." })}
          rows={requests.map((r) => [
            <code key="u" className="text-[12px]">{r.userId}</code>,
            <Badge key="k" tone={r.kind === "delete" ? "danger" : "info"}>{r.kind}</Badge>,
            r.status,
            due(r.$createdAt),
            r.status === "pending" ? (
              <form key="f" action={handleDataRequest} className="flex gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={r.$id} />
                <Submit size="sm" variant={r.kind === "delete" ? "danger" : "primary"} name="decision" value="complete">{t({ ar: "نفّذ", en: "Complete", fr: "Exécuter" })}</Submit>
                <Submit size="sm" variant="secondary" name="decision" value="reject">{t({ ar: "ارفض", en: "Reject", fr: "Refuser" })}</Submit>
              </form>
            ) : (
              <span key="f" className="text-[12px] text-muted">—</span>
            ),
          ])}
        />
      </Page>
    </>
  );
}
