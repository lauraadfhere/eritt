import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge, Breadcrumbs, Callout, Card, DataTable, Page, Select, Submit, TextArea } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LessonPlayer } from "@/components/learn/LessonPlayer";
import { ActivityTracker } from "@/components/learn/ActivityTracker";
import { Link } from "@/i18n/navigation";
import { FileText, MonitorPlay, Presentation } from "lucide-react";
import { LessonReader } from "@/components/learn/LessonReader";
import { getLesson, lessons, pathFor, slugForId } from "@/lib/library";
import { localize } from "@/lib/content/types";
import { getSession } from "@/lib/session";
import { createReport } from "@/lib/actions/roles";
import { Query, first, safe } from "@/lib/db";
import type { LessonProgress } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/lessons/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLesson(slug);
  return lesson ? { title: `${lesson.id} · ${lesson.title}`, description: lesson.objectives.join(" ") } : {};
}

export default async function LessonPage({ params, searchParams }: PageProps<"/[locale]/lessons/[slug]">) {
  const { locale, slug } = await params;
  const sp = await searchParams;
  const lesson = getLesson(slug);
  if (!lesson) notFound();
  const t = localize(locale);
  const session = await getSession();
  const progress = session
    ? await safe(() => first<LessonProgress>("lesson_progress", [Query.equal("profileId", session.active.$id), Query.equal("lessonId", lesson.id)]), null)
    : null;

  const path = pathFor(session?.active ?? {});
  const order = path.lessons.includes(lesson.id) ? path.lessons : lessons.map((l) => l.id);
  const nextId = order.slice(order.indexOf(lesson.id) + 1).find((id) => slugForId(id));
  const nextHref = nextId ? `/lessons/${slugForId(nextId)}` : null;
  const profile = session?.active;

  return (
    <>
      {session && <ActivityTracker type="lesson" refKey={slug} />}
      <HeroBanner title={`${lesson.id} · ${lesson.title}`} description={lesson.localContext}>
        <Badge tone="info">{lesson.cefr}</Badge>
        <Badge>{lesson.track}</Badge>
        <Badge>{lesson.duration}</Badge>
        {lesson.ageStages.map((a) => (
          <Badge key={a}>{a}</Badge>
        ))}
        <span className="flex w-full flex-wrap gap-2 pt-2">
          {(["slides", "pdf", "video"] as const).map((v) => (
            <Link key={v} href={`/lessons/${lesson.slug}/reader?view=${v}`} className="inline-flex items-center gap-1.5 bg-ink px-3.5 py-2 text-[13px] font-bold text-sun transition hover:bg-[#2a2a2a]">
              {v === "slides" ? <Presentation className="size-4" aria-hidden /> : v === "pdf" ? <FileText className="size-4" aria-hidden /> : <MonitorPlay className="size-4" aria-hidden />}
              {v === "slides" ? t({ ar: "عرض الشرائح", en: "Slides", fr: "Diapositives" }) : v === "pdf" ? t({ ar: "ملف PDF", en: "PDF handout", fr: "Fiche PDF" }) : t({ ar: "فيديو", en: "Video", fr: "Vidéo" })}
            </Link>
          ))}
        </span>
        {progress?.status === "completed" && <Badge tone="brand">{t({ ar: "مكتمل", en: "Completed", fr: "Terminée" })}</Badge>}
      </HeroBanner>
      <div className="border-b border-rule bg-white px-6 py-3">
        <div className="mx-auto flex max-w-[1200px] items-center gap-4">
          <LessonReader lesson={lesson} slow={profile?.ageStage === "senior" || Boolean(profile?.lowData)} />
          <p className="text-xs text-muted">
            {t({
              ar: "القارئ الصوتي يقرأ العنوان والأهداف والمفردات والحوار بصوت إنجليزي — دون مغادرة الجهاز.",
              en: "The reader speaks the title, objectives, vocabulary and dialogue in English — nothing leaves the device.",
              fr: "Le lecteur lit le titre, les objectifs, le vocabulaire et le dialogue en anglais — rien ne quitte l'appareil.",
            })}
          </p>
        </div>
      </div>
      <Breadcrumbs
        items={[
          { label: t({ ar: "الدروس", en: "Lessons", fr: "Leçons" }), href: "/lessons" },
          { label: lesson.cefr, href: `/lessons?level=${lesson.level}` },
          { label: lesson.title },
        ]}
      />
      <Page>
        {sp.reported && (
          <Callout tone="success">{t({ ar: "شكراً، وصل بلاغك إلى فريق المراجعة.", en: "Thank you. Your report reached the review team.", fr: "Merci, votre signalement a été transmis." })}</Callout>
        )}
        {!session && (
          <Callout tone="info">
            {t({
              ar: "يمكنك تجربة الدرس كاملاً دون حساب. لحفظ تقدّمك وإرسال عملك إلى أستاذ، أنشئ حساباً مجانياً.",
              en: "You can try the whole lesson without an account. To save progress and send work to a teacher, create a free account.",
              fr: "Vous pouvez essayer toute la leçon sans compte. Créez un compte gratuit pour enregistrer vos progrès.",
            })}
          </Callout>
        )}
        {profile?.accountState === "pending_consent" ? (
          <Callout tone="warn" title={t({ ar: "بانتظار موافقة الولي", en: "Waiting for guardian consent", fr: "En attente du consentement parental" })}>
            {t({ ar: "يبدأ الطفل الدروس بعد موافقة وليّه من لوحة الولي.", en: "The child can start once their guardian consents in the parent dashboard.", fr: "L'enfant pourra commencer après le consentement du parent." })}
          </Callout>
        ) : (
          <LessonPlayer
            lesson={lesson}
            signedIn={Boolean(session)}
            startStep={progress && progress.status !== "completed" ? progress.step : 1}
            nextHref={nextHref}
            slowAudio={profile?.ageStage === "senior" || Boolean(profile?.lowData)}
          />
        )}

        {/* Full lesson plan: everything in this lesson at a glance — objectives,
            vocabulary, the 8-step flow, the dialogue and the teacher notes. */}
        <section className="mt-10 border-t border-rule pt-8">
          <h2 className="font-display text-xl font-bold text-ink">
            {t({ ar: "خطة الدرس كاملة", en: "Full lesson plan", fr: "Plan de la leçon" })}
          </h2>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Card>
              <h3 className="text-sm font-bold text-ink">
                {t({ ar: "الأهداف", en: "Objectives", fr: "Objectifs" })}
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-text" dir="ltr">
                {lesson.objectives.map((o) => (
                  <li key={o} className="flex gap-2">
                    <span aria-hidden className="mt-1 size-1.5 shrink-0 rounded-full bg-sun ring-1 ring-ink/30" />
                    {o}
                  </li>
                ))}
              </ul>
              {lesson.roleMap.length > 0 && (
                <>
                  <h3 className="mt-5 text-sm font-bold text-ink">
                    {t({ ar: "لمن هذا الدرس", en: "Who this lesson serves", fr: "Pour qui" })}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-muted">
                    {lesson.roleMap.map((r) => (
                      <li key={r.label}>
                        <span className="font-semibold text-text">{r.label}:</span> {r.text}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Card>

            <Card>
              <h3 className="text-sm font-bold text-ink">
                {t({ ar: "المفردات", en: "Vocabulary", fr: "Vocabulaire" })}
              </h3>
              <div className="mt-3" dir="ltr">
                <DataTable
                  columns={[lesson.vocabHeader[0] ?? "English", "العربية", "Français"]}
                  rows={lesson.vocabulary.map((v) => [v.en, v.ar, v.fr])}
                />
              </div>
            </Card>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Card>
              <h3 className="text-sm font-bold text-ink">
                {t({ ar: "خطوات الدرس", en: "Lesson steps", fr: "Étapes" })}
              </h3>
              <ol className="mt-3 space-y-2.5">
                {lesson.steps.map((s) => (
                  <li key={s.n} className="flex gap-3 text-sm">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded bg-ink text-[11px] font-bold text-sun">
                      {s.n}
                    </span>
                    <span>
                      <span className="font-semibold text-ink">{s.name}</span>
                      <span className="text-muted"> · {s.duration}</span>
                      {s.note && <span className="mt-0.5 block text-xs text-muted">{s.note}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>

            <div className="space-y-5">
              {lesson.dialogue.length > 0 && (
                <Card>
                  <h3 className="text-sm font-bold text-ink">
                    {t({ ar: "الحوار", en: "Dialogue", fr: "Dialogue" })}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm" dir="ltr">
                    {lesson.dialogue.map((d, i) => (
                      <li key={i}>
                        <span className="font-bold text-link">{d.speaker}:</span> {d.line}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              {lesson.notes.length > 0 && (
                <Card>
                  <h3 className="text-sm font-bold text-ink">
                    {t({ ar: "ملاحظات", en: "Notes", fr: "Remarques" })}
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm">
                    {lesson.notes.map((n, i) => (
                      <li key={i}>
                        <span className="font-semibold text-ink">{n.label}</span>
                        <p className="mt-0.5 leading-relaxed text-muted">{n.body}</p>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </div>
        </section>

        <details className="border border-rule bg-panel px-4 py-3">
          <summary className="cursor-pointer text-[14px] font-medium">{t({ ar: "أبلغ عن خطأ في هذا الدرس", en: "Report a mistake in this lesson", fr: "Signaler une erreur dans cette leçon" })}</summary>
          <form action={createReport} className="mt-4 grid gap-4 sm:max-w-xl">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="targetType" value="content" />
            <input type="hidden" name="targetId" value={lesson.id} />
            <input type="hidden" name="back" value={`/lessons/${lesson.slug}`} />
            <Select
              label={t({ ar: "السبب", en: "Reason", fr: "Motif" })}
              name="reason"
              options={[
                { value: "error", label: t({ ar: "خطأ لغوي أو في الجواب", en: "Language or answer error", fr: "Erreur de langue ou de réponse" }) },
                { value: "inappropriate", label: t({ ar: "محتوى غير لائق", en: "Inappropriate content", fr: "Contenu inapproprié" }) },
                { value: "other", label: t({ ar: "سبب آخر", en: "Other", fr: "Autre" }) },
              ]}
            />
            <TextArea label={t({ ar: "التفاصيل", en: "Details", fr: "Détails" })} name="details" rows={3} />
            <div>
              <Submit variant="dark" size="sm">
                {t({ ar: "أرسل البلاغ", en: "Send report", fr: "Envoyer" })}
              </Submit>
            </div>
          </form>
        </details>
      </Page>
    </>
  );
}
