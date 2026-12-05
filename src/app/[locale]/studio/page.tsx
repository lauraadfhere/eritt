import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, ButtonLink, DataTable, Page, Panel, StatGrid } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { can } from "@/lib/rbac";
import { localize } from "@/lib/content/types";
import { lessons, LEVELS, tracks } from "@/lib/library";
import { Query, list } from "@/lib/db";
import type { ContentItem } from "@/lib/types";
import { STATUS_TONE } from "@/components/roles/ContentForm";


export async function generateMetadata({ params }: PageProps<"/[locale]/studio">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "استوديو المحتوى", en: "Content studio", fr: "Studio de contenu" }) };
}

export default async function StudioPage({ params, searchParams }: PageProps<"/[locale]/studio">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("content.draft", "content.review");
  const status = String(sp.status ?? "");
  const reviewer = can(session.user.roles, "content.review");
  const queries = [Query.orderDesc("$updatedAt"), Query.limit(100)];
  if (!reviewer) queries.push(Query.equal("authorId", session.user.id));
  if (status) queries.push(Query.equal("status", status));
  const items = await list<ContentItem>("content_items", queries);

  return (
    <>
      <HeroBanner title={t({ ar: "استوديو المحتوى", en: "Content studio", fr: "Studio de contenu" })} description={t({ ar: "مسودة ← مراجعة ← تعديل ← اعتماد ← نشر ← سحب. لا يعتمد المؤلف درسه بنفسه.", en: "Draft → Review → Revise → Approved → Published → Retired. Authors never approve their own lessons.", fr: "Brouillon → Relecture → Révision → Validé → Publié → Retiré." })}>
        {can(session.user.roles, "content.draft") && <ButtonLink href="/studio/new">{t({ ar: "درس جديد", en: "New lesson", fr: "Nouvelle leçon" })}</ButtonLink>}
      </HeroBanner>
      <AreaNav area="studio" active={status === "in_review" ? "/studio?status=in_review" : "/studio"} />
      <Page>
        <StatGrid
          items={[
            { label: t({ ar: "دروس منشورة في المكتبة", en: "Library lessons published", fr: "Leçons publiées" }), value: String(lessons.length) },
            { label: t({ ar: "مسودات الاستوديو", en: "Studio drafts", fr: "Brouillons" }), value: String(items.filter((i) => i.status === "draft").length) },
            { label: t({ ar: "قيد المراجعة", en: "In review", fr: "En relecture" }), value: String(items.filter((i) => i.status === "in_review").length) },
            { label: t({ ar: "معتمدة", en: "Approved", fr: "Validées" }), value: String(items.filter((i) => i.status === "approved").length) },
          ]}
        />
        <DataTable
          columns={[t({ ar: "العنوان", en: "Title", fr: "Titre" }), "CEFR", t({ ar: "المسار", en: "Track", fr: "Filière" }), t({ ar: "الحالة", en: "Status", fr: "Statut" }), t({ ar: "النسخة", en: "Version", fr: "Version" }), t({ ar: "آخر تعديل", en: "Updated", fr: "Modifié" })]}
          empty={t({ ar: "لا محتوى هنا بعد.", en: "No content here yet.", fr: "Aucun contenu." })}
          rows={items.map((i) => [
            <Link key="t" href={`/studio/${i.$id}`} className="font-medium text-link hover:underline" lang="en">{i.title}</Link>,
            i.cefr,
            i.track ?? "—",
            <Badge key="s" tone={STATUS_TONE[i.status]}>{i.status.replace("_", " ")}</Badge>,
            `v${i.version}`,
            new Date(i.$updatedAt).toLocaleDateString(locale),
          ])}
        />
        <Panel title={t({ ar: "تغطية المكتبة", en: "Catalogue coverage", fr: "Couverture du catalogue" })}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] border border-rule text-[13px]">
              <thead className="bg-panel-head"><tr><th className="px-3 py-2 text-start" scope="col">Track</th>{LEVELS.map((l) => <th key={l} scope="col" className="px-3 py-2 text-start">{l}</th>)}</tr></thead>
              <tbody>
                {tracks.map((tr) => (
                  <tr key={tr} className="border-t border-rule bg-white">
                    <th scope="row" className="px-3 py-2 text-start font-medium">{tr}</th>
                    {LEVELS.map((l) => {
                      const n = lessons.filter((x) => x.track === tr && x.level === l).length;
                      return <td key={l} className={`px-3 py-2 ${n ? "font-semibold" : "text-muted"}`}>{n || "·"}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </Page>
    </>
  );
}
