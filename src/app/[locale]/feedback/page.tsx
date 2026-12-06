import type { Metadata } from "next";
import { MessageSquareText, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Callout } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { FeedbackThread } from "@/components/feedback/FeedbackThread";
import { requireSession } from "@/lib/session";
import { Query, first, list, safe, update } from "@/lib/db";
import { lessonById, slugForId } from "@/lib/library";
import { localize, pick } from "@/lib/content/types";
import type { ClassRow, FeedbackMessage, Profile, Submission } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/feedback">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "ملاحظات الأستاذ", en: "Teacher feedback", fr: "Retours de l'enseignant" }) };
}

// Learner side of teacher feedback: a general conversation with each
// teacher plus a thread on every submitted piece of work. Opening the page
// marks the teacher's messages as read.
export default async function FeedbackPage({ params, searchParams }: PageProps<"/[locale]/feedback">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requireSession();
  const p = session.active;

  const [classes, subs, messages] = await Promise.all([
    safe(() => list<ClassRow>("classes", [Query.contains("learnerIds", p.$id), Query.limit(10)]), []),
    safe(() => list<Submission>("submissions", [Query.equal("profileId", p.$id), Query.orderDesc("$createdAt"), Query.limit(30)]), []),
    safe(() => list<FeedbackMessage>("feedback_messages", [Query.equal("learnerId", p.$id), Query.orderAsc("$createdAt"), Query.limit(500)]), []),
  ]);
  const teacherIds = [...new Set(classes.map((c) => c.teacherId))];
  const teacherNames = new Map(
    await Promise.all(teacherIds.map(async (id) => [id, (await safe(() => first<Profile>("profiles", [Query.equal("userId", id)]), null))?.name ?? t({ ar: "الأستاذ", en: "Teacher", fr: "Enseignant" })] as const)),
  );
  const teacherOf = (classId: string | null) => classes.find((c) => c.$id === classId)?.teacherId ?? null;

  const unreadIds = messages.filter((m) => m.fromTeacher && !m.readAt).map((m) => m.$id);
  if (unreadIds.length) {
    const now = new Date().toISOString();
    await Promise.all(unreadIds.map((id) => safe(() => update<FeedbackMessage>("feedback_messages", id, { readAt: now }), null)));
  }

  return (
    <LearnShell active="/feedback">
      <div className="space-y-8">
        <header>
          <h1 className="font-hand text-[2.4rem] leading-tight text-ink">{t({ ar: "ملاحظات الأستاذ", en: "Teacher feedback", fr: "Retours de l'enseignant" })}</h1>
          <p className="mt-1 text-[14px] text-muted">{t({ ar: "تقييمات أعمالك وملاحظات أستاذك — وردّ عليها مباشرة.", en: "Grades on your work and notes from your teacher — reply right here.", fr: "Notes sur vos travaux et messages de l'enseignant — répondez ici." })}</p>
        </header>
        {sp.sent && <Callout tone="success">{t({ ar: "أُرسلت رسالتك وأُشعر أستاذك.", en: "Message sent — your teacher has been notified.", fr: "Message envoyé, l'enseignant est notifié." })}</Callout>}
        {unreadIds.length > 0 && <Callout tone="info">{t({ ar: `${unreadIds.length} رسائل جديدة من أستاذك.`, en: `${unreadIds.length} new messages from your teacher.`, fr: `${unreadIds.length} nouveaux messages.` })}</Callout>}

        {classes.length === 0 ? (
          <div className="border border-dashed border-ink/30 bg-panel p-8 text-center">
            <Users className="mx-auto size-9 text-muted" aria-hidden />
            <p className="mt-3 font-display text-[19px] font-bold text-ink">{t({ ar: "لست في قسم بعد", en: "You're not in a class yet", fr: "Pas encore dans une classe" })}</p>
            <p className="mt-1 text-[14px] text-muted">{t({ ar: "اطلب رمز القسم من أستاذك وأدخله في ملفك الشخصي.", en: "Ask your teacher for the class code and enter it in your profile.", fr: "Demandez le code de classe et saisissez-le dans votre profil." })}</p>
            <Link href="/profile" className="mt-4 inline-block bg-ink px-5 py-2.5 text-[14px] font-bold text-sun">{t({ ar: "إلى الملف الشخصي", en: "Go to profile", fr: "Aller au profil" })}</Link>
          </div>
        ) : (
          teacherIds.map((tid) => (
            <section key={tid} id="thread" className="border border-rule bg-panel p-5">
              <h2 className="flex items-center gap-2 font-display text-[20px] font-bold text-ink">
                <MessageSquareText className="size-5" aria-hidden />
                {t({ ar: "محادثة مع", en: "Conversation with", fr: "Conversation avec" })} {teacherNames.get(tid)}
              </h2>
              <div className="mt-4">
                <FeedbackThread
                  messages={messages.filter((m) => m.teacherId === tid && !m.submissionId)}
                  learnerId={p.$id}
                  teacherId={tid}
                  back="/feedback"
                  locale={locale}
                  viewerIsTeacher={false}
                  names={{ teacher: teacherNames.get(tid) ?? "", learner: p.name }}
                />
              </div>
            </section>
          ))
        )}

        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "أعمالي والتقييمات", en: "My work and grades", fr: "Mes travaux et notes" })}</h2>
          {subs.length === 0 ? (
            <p className="mt-3 text-[14px] text-muted">{t({ ar: "أرسل كتابة أو نص محادثة من خطوات الدرس ليقيّمه أستاذك.", en: "Send writing or a speaking transcript from a lesson's steps for your teacher to review.", fr: "Envoyez un écrit ou un oral depuis une leçon." })}</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {subs.map((s) => {
                const tid = teacherOf(s.classId);
                const thread = messages.filter((m) => m.submissionId === s.$id);
                const lesson = lessonById(s.lessonId);
                return (
                  <li key={s.$id} className="border border-rule bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-panel-head px-4 py-2.5 text-[13px]">
                      <Link href={`/lessons/${slugForId(s.lessonId) ?? ""}`} className="font-semibold text-ink hover:text-link" lang="en">{s.lessonId} · {lesson?.title}</Link>
                      <span className="flex items-center gap-2">
                        <Badge>{s.kind}</Badge>
                        {s.status === "reviewed" ? <Badge tone="brand">{s.grade != null ? `${s.grade}/100` : t({ ar: "مُقيّم", en: "Reviewed", fr: "Corrigé" })}</Badge> : <Badge tone="warn">{t({ ar: "بانتظار التقييم", en: "Waiting for review", fr: "En attente" })}</Badge>}
                      </span>
                    </div>
                    <div className="grid gap-5 p-4 lg:grid-cols-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{t({ ar: "ما أرسلته", en: "What you sent", fr: "Votre envoi" })}</p>
                        <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-text" lang="en" dir="ltr">{s.body}</p>
                      </div>
                      {tid ? (
                        <FeedbackThread
                          messages={thread}
                          learnerId={p.$id}
                          teacherId={tid}
                          submissionId={s.$id}
                          back="/feedback"
                          locale={locale}
                          viewerIsTeacher={false}
                          names={{ teacher: teacherNames.get(tid) ?? "", learner: p.name }}
                          intro={s.feedback ? { text: s.feedback, grade: s.grade } : null}
                        />
                      ) : (
                        <p className="text-[13.5px] text-muted">{t({ ar: "أُرسل هذا العمل خارج قسم، فلا أستاذ مرتبط به.", en: "This work was sent outside a class, so no teacher is linked.", fr: "Envoyé hors classe : aucun enseignant lié." })}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </LearnShell>
  );
}
