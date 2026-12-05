import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, Callout, EmptyState, Field, Page, Submit, TextArea } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { reviewSubmission } from "@/lib/actions/roles";
import { lessonById } from "@/lib/library";
import { Query, get, list } from "@/lib/db";
import type { ClassRow, Profile, Submission } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/teach/submissions">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "أعمال للتقييم", en: "Submissions", fr: "Copies" }) };
}

export default async function SubmissionsPage({ params, searchParams }: PageProps<"/[locale]/teach/submissions">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("submission.review");
  const showDone = sp.view === "reviewed";
  const classes = await list<ClassRow>("classes", [Query.equal("teacherId", session.user.id), Query.limit(100)]);
  const subs = classes.length
    ? await list<Submission>("submissions", [Query.equal("classId", classes.map((c) => c.$id)), Query.equal("status", showDone ? "reviewed" : "submitted"), Query.orderAsc("$createdAt"), Query.limit(50)])
    : [];
  const people = new Map((await Promise.all([...new Set(subs.map((s) => s.profileId))].map((id) => get<Profile>("profiles", id)))).filter(Boolean).map((p) => [p!.$id, p!]));
  const className = (id: string | null) => classes.find((c) => c.$id === id)?.name ?? "";

  return (
    <>
      <HeroBanner title={t({ ar: "أعمال للتقييم", en: "Submissions to review", fr: "Copies à corriger" })} description={t({ ar: "الكتابة ونصوص التحدّث التي أرسلها متعلموك من الخطوتين ٥ و٦.", en: "Writing and speaking transcripts your learners sent from steps 5 and 6.", fr: "Productions écrites et orales envoyées par vos élèves." })} />
      <AreaNav area="teach" active="/teach/submissions" />
      <Page>
        {sp.reviewed && <Callout tone="success">{t({ ar: "حُفظ التقييم وأُشعر المتعلم.", en: "Grade saved and learner notified.", fr: "Note enregistrée, élève notifié." })}</Callout>}
        <div className="flex gap-2 text-[13px]">
          <Link href="/teach/submissions" className={`px-3 py-1.5 ${!showDone ? "bg-chrome text-white" : "bg-panel-head"}`}>{t({ ar: "بانتظار التقييم", en: "Waiting", fr: "En attente" })}</Link>
          <Link href="/teach/submissions?view=reviewed" className={`px-3 py-1.5 ${showDone ? "bg-chrome text-white" : "bg-panel-head"}`}>{t({ ar: "مُقيّمة", en: "Reviewed", fr: "Corrigées" })}</Link>
        </div>
        {subs.length === 0 ? (
          <EmptyState>{showDone ? t({ ar: "لا أعمال مقيّمة بعد.", en: "No reviewed work yet.", fr: "Aucune copie corrigée." }) : t({ ar: "لا أعمال بانتظارك. أحسنت!", en: "Nothing waiting for you. Well done!", fr: "Rien en attente. Bravo !" })}</EmptyState>
        ) : (
          <ul className="space-y-5">
            {subs.map((s) => (
              <li key={s.$id} className="border border-rule bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-panel-head px-4 py-2 text-[13px]">
                  <span className="font-semibold">{people.get(s.profileId)?.name ?? "—"} · {className(s.classId)}</span>
                  <span className="flex items-center gap-2">
                    <Badge tone="info">{s.lessonId}</Badge>
                    <Badge>{s.kind}</Badge>
                    <span className="text-muted">{new Date(s.$createdAt).toLocaleString(locale)}</span>
                  </span>
                </div>
                <div className="grid gap-5 p-4 lg:grid-cols-[1.4fr_1fr]">
                  <div>
                    <p className="text-[12px] text-muted" lang="en">{lessonById(s.lessonId)?.title}</p>
                    <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap" lang="en" dir="ltr">{s.body}</p>
                  </div>
                  {showDone ? (
                    <div className="text-[14px]">
                      <p className="font-semibold">{s.grade}/100</p>
                      <p className="mt-1 text-muted">{s.feedback}</p>
                    </div>
                  ) : (
                    <form action={reviewSubmission} className="space-y-3">
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={s.$id} />
                      <Field label={t({ ar: "التقييم من ١٠٠", en: "Grade out of 100", fr: "Note sur 100" })} name="grade" type="number" min={0} max={100} required />
                      <TextArea label={t({ ar: "ملاحظة واحدة واضحة", en: "One clear piece of feedback", fr: "Un retour clair" })} name="feedback" rows={3} />
                      <Submit size="sm">{t({ ar: "احفظ التقييم", en: "Save grade", fr: "Enregistrer" })}</Submit>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
