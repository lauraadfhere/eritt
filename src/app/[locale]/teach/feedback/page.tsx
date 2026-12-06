import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, Callout, EmptyState, Page } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { Avatar } from "@/components/Avatar";
import { FeedbackThread } from "@/components/feedback/FeedbackThread";
import { requirePermission } from "@/lib/session";
import { Query, get, list, safe, update } from "@/lib/db";
import { lessonById } from "@/lib/library";
import { localize } from "@/lib/content/types";
import type { ClassRow, FeedbackMessage, Profile, Submission } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/teach/feedback">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "صندوق الملاحظات", en: "Feedback inbox", fr: "Boîte des retours" }) };
}

// Teacher inbox: every learner across the teacher's classes, sorted by the
// latest message with unread counts; one learner's threads open on the right.
export default async function TeacherFeedbackPage({ params, searchParams }: PageProps<"/[locale]/teach/feedback">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("submission.review");
  const classes = await list<ClassRow>("classes", [Query.equal("teacherId", session.user.id), Query.limit(100)]);
  const learnerIds = [...new Set(classes.flatMap((c) => c.learnerIds))];
  const [learners, messages] = await Promise.all([
    Promise.all(learnerIds.map((id) => safe(() => get<Profile>("profiles", id), null))),
    safe(() => list<FeedbackMessage>("feedback_messages", [Query.equal("teacherId", session.user.id), Query.orderAsc("$createdAt"), Query.limit(1000)]), []),
  ]);
  const roster = learners
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
    .map((l) => {
      const mine = messages.filter((m) => m.learnerId === l.$id);
      return { l, last: mine[mine.length - 1] ?? null, unread: mine.filter((m) => !m.fromTeacher && !m.readAt).length };
    })
    .sort((a, b) => (b.unread - a.unread) || (b.last?.$createdAt ?? "").localeCompare(a.last?.$createdAt ?? ""));
  const selectedId = typeof sp.learner === "string" && learnerIds.includes(sp.learner) ? sp.learner : roster[0]?.l.$id;
  const selected = roster.find((r) => r.l.$id === selectedId)?.l ?? null;
  const subs = selected
    ? await safe(() => list<Submission>("submissions", [Query.equal("profileId", selected.$id), Query.equal("classId", classes.map((c) => c.$id)), Query.orderDesc("$createdAt"), Query.limit(20)]), [])
    : [];
  const thread = selected ? messages.filter((m) => m.learnerId === selected.$id) : [];

  // Opening a learner's threads marks their messages read.
  const unreadIds = thread.filter((m) => !m.fromTeacher && !m.readAt).map((m) => m.$id);
  if (unreadIds.length) {
    const now = new Date().toISOString();
    await Promise.all(unreadIds.map((id) => safe(() => update<FeedbackMessage>("feedback_messages", id, { readAt: now }), null)));
  }
  const teacherName = session.active.name;
  const back = selected ? `/teach/feedback?learner=${selected.$id}` : "/teach/feedback";

  return (
    <>
      <HeroBanner title={t({ ar: "صندوق الملاحظات", en: "Feedback inbox", fr: "Boîte des retours" })} description={t({ ar: "ملاحظات لمتعلميك وردودهم على تقييماتك — كلها في مكان واحد.", en: "Notes to your learners and their replies to your grades — all in one place.", fr: "Vos notes aux élèves et leurs réponses, au même endroit." })} />
      <AreaNav area="teach" active="/teach/feedback" />
      <Page>
        {sp.sent && <Callout tone="success">{t({ ar: "أُرسلت الرسالة وأُشعر المتعلم.", en: "Message sent and learner notified.", fr: "Message envoyé, élève notifié." })}</Callout>}
        {roster.length === 0 ? (
          <EmptyState>{t({ ar: "لا متعلمين في أقسامك بعد.", en: "No learners in your classes yet.", fr: "Aucun élève dans vos classes." })}</EmptyState>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            <nav aria-label={t({ ar: "المتعلمون", en: "Learners", fr: "Élèves" })} className="h-fit border border-rule bg-white">
              <ul className="divide-y divide-rule">
                {roster.map(({ l, last, unread }) => (
                  <li key={l.$id}>
                    <Link href={`/teach/feedback?learner=${l.$id}`} aria-current={l.$id === selectedId ? "page" : undefined} className={`flex items-center gap-3 px-3 py-3 transition ${l.$id === selectedId ? "bg-sun" : "hover:bg-panel"}`}>
                      <Avatar name={l.name} fileId={l.avatarFileId} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-bold text-ink">{l.name}</span>
                        <span className="block truncate text-[12px] text-muted" dir="auto">{last ? last.body : t({ ar: "لا رسائل", en: "No messages", fr: "Aucun message" })}</span>
                      </span>
                      {unread > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-danger px-1 text-[11px] font-bold leading-5 text-white">{unread}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {selected && (
              <div className="space-y-6">
                <section id="thread" className="border border-rule bg-panel p-5">
                  <h2 className="font-display text-[20px] font-bold text-ink">
                    {t({ ar: "ملاحظة عامة إلى", en: "General notes with", fr: "Notes générales avec" })} {selected.name}
                    {selected.cefrCurrent && <span className="ms-2 align-middle"><Badge tone="info">{selected.cefrCurrent}</Badge></span>}
                  </h2>
                  <div className="mt-4">
                    <FeedbackThread messages={thread.filter((m) => !m.submissionId)} learnerId={selected.$id} teacherId={session.user.id} back={back} locale={locale} viewerIsTeacher names={{ teacher: teacherName, learner: selected.name }} />
                  </div>
                </section>

                <section>
                  <h2 className="font-display text-[20px] font-bold text-ink">{t({ ar: "أعماله", en: "Their work", fr: "Ses travaux" })}</h2>
                  {subs.length === 0 ? (
                    <p className="mt-2 text-[14px] text-muted">{t({ ar: "لم يرسل أعمالًا بعد.", en: "No submissions yet.", fr: "Aucun travail envoyé." })}</p>
                  ) : (
                    <ul className="mt-3 space-y-4">
                      {subs.map((s) => (
                        <li key={s.$id} className="border border-rule bg-white">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-panel-head px-4 py-2 text-[13px]">
                            <span className="font-semibold" lang="en">{s.lessonId} · {lessonById(s.lessonId)?.title}</span>
                            <span className="flex gap-2">
                              <Badge>{s.kind}</Badge>
                              {s.status === "reviewed" ? <Badge tone="brand">{s.grade}/100</Badge> : <Link href="/teach/submissions" className="text-[12px] font-bold text-link hover:underline">{t({ ar: "قيّمه", en: "Grade it", fr: "Corriger" })}</Link>}
                            </span>
                          </div>
                          <div className="grid gap-5 p-4 lg:grid-cols-2">
                            <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed" lang="en" dir="ltr">{s.body}</p>
                            <FeedbackThread messages={thread.filter((m) => m.submissionId === s.$id)} learnerId={selected.$id} teacherId={session.user.id} submissionId={s.$id} back={back} locale={locale} viewerIsTeacher names={{ teacher: teacherName, learner: selected.name }} intro={s.feedback ? { text: s.feedback, grade: s.grade } : null} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            )}
          </div>
        )}
      </Page>
    </>
  );
}
