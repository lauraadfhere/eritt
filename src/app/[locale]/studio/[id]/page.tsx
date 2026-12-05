import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { notFound } from "next/navigation";
import { Badge, Breadcrumbs, Callout, Page, Panel, Submit, TextArea } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { CHECKLIST, ContentForm, STATUS_TONE } from "@/components/roles/ContentForm";
import { Markdown } from "@/components/learn/Markdown";
import { requirePermission } from "@/lib/session";
import { can, canReviewContent } from "@/lib/rbac";
import { localize } from "@/lib/content/types";
import { moveContent } from "@/lib/actions/roles";
import { Query, get, list } from "@/lib/db";
import type { AuditLog, ContentItem } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/studio/[id]">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "تحرير الدرس", en: "Edit lesson", fr: "Modifier la leçon" }) };
}

export default async function StudioItemPage({ params, searchParams }: PageProps<"/[locale]/studio/[id]">) {
  const { locale, id } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("content.draft", "content.review");
  const item = await get<ContentItem>("content_items", id);
  const roles = session.user.roles;
  const isAuthor = item?.authorId === session.user.id;
  if (!item || (!isAuthor && !can(roles, "content.review"))) notFound();
  const editable = isAuthor && (item.status === "draft" || item.status === "changes_requested");
  const reviewer = canReviewContent(session.user.id, roles, item.authorId);
  const history = await list<AuditLog>("audit_logs", [Query.equal("targetId", item.$id), Query.orderDesc("$createdAt"), Query.limit(20)]);

  const action = (name: string, label: string, variant: "primary" | "secondary" | "danger" | "dark" = "primary", withNotes = false) => (
    <form action={moveContent} className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={item.$id} />
      <input type="hidden" name="action" value={name} />
      {withNotes && <TextArea label={t({ ar: "ملاحظات المراجعة", en: "Review notes", fr: "Notes de relecture" })} name="notes" rows={3} required={name === "request_changes"} />}
      <Submit variant={variant} size="sm">{label}</Submit>
    </form>
  );

  return (
    <>
      <HeroBanner title={item.title} description={`${item.cefr} · ${item.track ?? "—"} · v${item.version}`}>
        <Badge tone={STATUS_TONE[item.status]}>{item.status.replace("_", " ")}</Badge>
      </HeroBanner>
      <AreaNav area="studio" active="/studio" />
      <Breadcrumbs items={[{ label: t({ ar: "استوديو المحتوى", en: "Content studio", fr: "Studio" }), href: "/studio" }, { label: item.title }]} />
      <Page>
        {sp.saved && <Callout tone="success">{t({ ar: "حُفظت المسودة.", en: "Draft saved.", fr: "Brouillon enregistré." })}</Callout>}
        {sp.error === "sod" && <Callout tone="danger">{t({ ar: "لا يمكن للمؤلف مراجعة أو اعتماد درسه بنفسه.", en: "An author cannot review or approve their own lesson.", fr: "Un auteur ne peut pas valider sa propre leçon." })}</Callout>}
        {sp.error === "checklist" && <Callout tone="warn">{t({ ar: "أكمل قائمة الجودة كلها قبل الاعتماد.", en: "Complete the whole quality checklist before approval.", fr: "Complétez la liste qualité avant validation." })}</Callout>}
        {item.reviewNotes && (
          <Callout tone={item.status === "changes_requested" ? "warn" : "note"} title={t({ ar: "ملاحظات المراجع", en: "Reviewer notes", fr: "Notes du relecteur" })}>
            {item.reviewNotes}
          </Callout>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {editable ? (
            <ContentForm item={item} editable />
          ) : (
            <Panel title={t({ ar: "معاينة", en: "Preview", fr: "Aperçu" })}>
              <ul className="mb-4 list-disc ps-5 text-[14px]" lang="en" dir="ltr">
                {item.objectives.map((o) => <li key={o}>{o}</li>)}
              </ul>
              <div lang="en" dir="ltr"><Markdown source={item.body ?? ""} className="text-[15px]" /></div>
            </Panel>
          )}

          <aside className="space-y-6">
            <Panel title={t({ ar: "سير العمل", en: "Workflow", fr: "Workflow" })}>
              <div className="space-y-4">
                {isAuthor && editable && action("submit", t({ ar: "أرسل للمراجعة", en: "Send for review", fr: "Envoyer en relecture" }))}
                {reviewer && item.status === "in_review" && (
                  <>
                    {action("approve", t({ ar: "اعتمد", en: "Approve", fr: "Valider" }), "primary", true)}
                    {action("request_changes", t({ ar: "اطلب تعديلات", en: "Request changes", fr: "Demander des modifications" }), "secondary", true)}
                  </>
                )}
                {reviewer && item.status === "approved" && action("publish", t({ ar: "انشر", en: "Publish", fr: "Publier" }), "dark")}
                {!isAuthor && can(roles, "content.retire") && item.status === "published" && action("retire", t({ ar: "اسحب الدرس", en: "Retire lesson", fr: "Retirer" }), "danger", true)}
                {isAuthor && !editable && <p className="text-[13px] text-muted">{t({ ar: "الدرس عند المراجع الآن.", en: "The lesson is with a reviewer now.", fr: "La leçon est en relecture." })}</p>}
              </div>
            </Panel>
            <Panel title={t({ ar: "قائمة الجودة", en: "Quality checklist", fr: "Liste qualité" })}>
              <ul className="space-y-1.5 text-[13px]">
                {CHECKLIST.map((c) => (
                  <li key={c.key} className="flex items-center gap-2">
                    {item.checklist.includes(c.key) ? <Check className="size-4 text-brand" aria-label="done" /> : <Minus className="size-4 text-muted" aria-label="missing" />}
                    {t(c.label)}
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title={t({ ar: "السجل", en: "History", fr: "Historique" })}>
              <ul className="space-y-1 text-[12px] text-muted">
                {history.map((h) => (
                  <li key={h.$id}>{new Date(h.$createdAt).toLocaleString(locale)} · {h.action}</li>
                ))}
              </ul>
            </Panel>
          </aside>
        </div>
      </Page>
    </>
  );
}
