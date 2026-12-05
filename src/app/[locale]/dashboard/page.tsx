import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, ButtonLink, Callout, EmptyState, Page, Panel, ProgressBar, StatGrid, Submit } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { Accomplishments, PathRing, ScoreRing, WeeklyActivity } from "@/components/learn/DashboardCharts";
import { BookOpenCheck, Brain, Clock3, Flag, Flame, GraduationCap, Target, Zap } from "lucide-react";
import { LearnShell } from "@/components/learn/LearnShell";
import { isChildProfile, requireSession } from "@/lib/session";
import { localize, pick } from "@/lib/content/types";
import { ROLES } from "@/lib/rbac";
import { lessonById, pathFor, paths, slugForId } from "@/lib/library";
import { progressFor, progressMap, reviewCounts, summarize } from "@/lib/learn/data";
import { switchProfile } from "@/lib/actions/learn";
import { Query, list } from "@/lib/db";
import { AGE_STAGES, MODES } from "@/lib/learn/taxonomy";
import { nowMs } from "@/lib/time";
import type { Assignment, ClassRow, Submission } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "لوحتي", en: "My dashboard", fr: "Mon tableau de bord" }) };
}

export default async function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await requireSession();
  const p = session.active;
  const [progress, reviews, classes, feedback] = await Promise.all([
    progressFor(p.$id),
    reviewCounts(p.$id),
    list<ClassRow>("classes", [Query.contains("learnerIds", p.$id), Query.equal("archived", false), Query.limit(10)]),
    list<Submission>("submissions", [Query.equal("profileId", p.$id), Query.equal("status", "reviewed"), Query.orderDesc("reviewedAt"), Query.limit(3)]),
  ]);
  const assignments = classes.length
    ? await list<Assignment>("assignments", [Query.equal("classId", classes.map((c) => c.$id)), Query.orderAsc("dueAt"), Query.limit(10)])
    : [];
  const done = progressMap(progress);
  const path = pathFor(p);
  const pathLessons = path.lessons.filter((id) => lessonById(id));
  const nextId = pathLessons.find((id) => done.get(id)?.status !== "completed") ?? pathLessons[0];
  const next = lessonById(nextId)!;
  const pathDone = pathLessons.filter((id) => done.get(id)?.status === "completed").length;
  const stats = summarize(progress);
  const isChild = isChildProfile(p);
  const managing = session.active.$id !== session.profile.$id;

  if (isChild) {
    const kidLessons = ["L01", "L03", "L02", "L04", "L05"].map(lessonById).filter((l) => l !== null);
    return (
      <>
        <HeroBanner title={t({ ar: `أهلاً ${p.name}!`, en: `Hello, ${p.name}!`, fr: `Bonjour, ${p.name} !` })} description={t({ ar: `وقتك اليوم: ${p.screenTimeMinutes ?? 20} دقيقة`, en: `Your time today: ${p.screenTimeMinutes ?? 20} minutes`, fr: `Ton temps aujourd'hui : ${p.screenTimeMinutes ?? 20} minutes` })}>
          {managing && (
            <form action={switchProfile}>
              <input type="hidden" name="locale" value={locale} />
              <Submit variant="secondary" size="sm">
                {t({ ar: "عودة إلى حساب الولي", en: "Back to the parent account", fr: "Retour au compte parent" })}
              </Submit>
            </form>
          )}
        </HeroBanner>
        <Page>
          {p.accountState === "pending_consent" && (
            <Callout tone="warn">{t({ ar: "ننتظر موافقة وليّك قبل البدء.", en: "We are waiting for your guardian's consent before you start.", fr: "Nous attendons l'accord de ton parent." })}</Callout>
          )}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kidLessons.map((l) => (
              <li key={l.id}>
                <Link href={`/lessons/${l.slug}`} className="flex min-h-36 flex-col justify-between border-2 border-chrome bg-white p-5 hover:bg-brand-soft">
                  <span className="text-[22px] leading-tight font-semibold" lang="en">
                    {l.title}
                  </span>
                  <span className="mt-3 flex items-center justify-between text-[14px] text-muted">
                    {l.minutes} min
                    {done.get(l.id)?.status === "completed" && <Badge tone="brand">{t({ ar: "أحسنت!", en: "Well done!", fr: "Bravo !" })}</Badge>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <StatGrid
            items={[
              { label: t({ ar: "النجوم", en: "Stars", fr: "Étoiles" }), value: String(Math.floor(p.xp / 10)) },
              { label: t({ ar: "الدروس المنجزة", en: "Lessons done", fr: "Leçons faites" }), value: String(stats.completed) },
              { label: t({ ar: "كلمات للمراجعة", en: "Words to review", fr: "Mots à revoir" }), value: String(reviews.due) },
              { label: t({ ar: "أيام متتالية", en: "Days in a row", fr: "Jours d'affilée" }), value: String(p.streakDays) },
            ]}
          />
        </Page>
      </>
    );
  }

  const stage = AGE_STAGES.find((s) => s.slug === p.ageStage);
  const mode = MODES.find((m) => m.slug === p.mode);
  const now = nowMs();

  // Weekly minutes: completed lessons attributed to their completion day.
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const minutesByDay = new Map<string, number>();
  for (const row of progress) {
    if (!row.completedAt) continue;
    const key = new Date(row.completedAt).toDateString();
    minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + Math.round(row.timeSec / 60));
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfToday.getTime() - (6 - i) * 864e5);
    return {
      label: d.toLocaleDateString(locale, { weekday: "short" }),
      value: minutesByDay.get(d.toDateString()) ?? 0,
      today: i === 6,
    };
  });

  const awards = [
    { icon: <GraduationCap size={18} />, earned: stats.completed >= 1, label: { ar: "أول درس", en: "First lesson", fr: "Première leçon" }, detail: { ar: "أكمل درسك الأول", en: "Finish your first lesson", fr: "Terminez une leçon" } },
    { icon: <BookOpenCheck size={18} />, earned: stats.completed >= 5, label: { ar: "خمسة دروس", en: "5 lessons done", fr: "5 leçons" }, detail: { ar: "أكمل ٥ دروس", en: "Complete 5 lessons", fr: "Terminez 5 leçons" } },
    { icon: <Flame size={18} />, earned: p.streakDays >= 3, label: { ar: "٣ أيام متتالية", en: "3-day streak", fr: "3 jours" }, detail: { ar: "تعلّم ٣ أيام متتالية", en: "Learn 3 days in a row", fr: "3 jours de suite" } },
    { icon: <Zap size={18} />, earned: p.streakDays >= 7, label: { ar: "أسبوع كامل", en: "Full week", fr: "Semaine complète" }, detail: { ar: "تعلّم ٧ أيام متتالية", en: "Learn 7 days in a row", fr: "7 jours de suite" } },
    { icon: <Target size={18} />, earned: stats.completed > 0 && stats.avgScore >= 80, label: { ar: "دقة عالية", en: "Sharpshooter", fr: "Précision" }, detail: { ar: "متوسط ٨٠٪+ في التحقق", en: "80%+ average score", fr: "Moyenne de 80%+" } },
    { icon: <Brain size={18} />, earned: reviews.mastered >= 10, label: { ar: "ذاكرة قوية", en: "Word master", fr: "Mémoire" }, detail: { ar: "أتقن ١٠ كلمات", en: "Master 10 words", fr: "Maîtrisez 10 mots" } },
    { icon: <Clock3 size={18} />, earned: stats.minutes >= 60, label: { ar: "ساعة تعلّم", en: "Deep learner", fr: "Une heure" }, detail: { ar: "٦٠ دقيقة من التعلّم", en: "60 minutes learned", fr: "60 minutes" } },
    { icon: <Flag size={18} />, earned: pathDone === pathLessons.length && pathLessons.length > 0, label: { ar: "مسار مكتمل", en: "Path complete", fr: "Parcours terminé" }, detail: { ar: "أنهِ مسارك كاملاً", en: "Finish your whole path", fr: "Terminez le parcours" } },
  ];

  return (
    <>
      <LearnShell active="/dashboard" full>
      <Page>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-medium text-balance text-ink sm:text-4xl">
              {t({ ar: `مرحباً بعودتك، ${p.name}`, en: `Welcome back, ${p.name}`, fr: `Bon retour, ${p.name}` })}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {[
                p.cefrCurrent && `${t({ ar: "المستوى", en: "Level", fr: "Niveau" })} ${p.cefrCurrent}`,
                stage && t(stage.name),
                mode && t(mode.name),
                `${p.xp} XP`,
                t({ ar: `${p.streakDays} أيام متتالية`, en: `${p.streakDays}-day streak`, fr: `${p.streakDays} jours d'affilée` }),
              ]
                .filter((c): c is string => Boolean(c))
                .map((c) => (
                  <span key={c} className="rounded-full bg-panel px-3 py-1 text-[12px] font-bold text-ink">
                    {c}
                  </span>
                ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink href={`/lessons/${next.slug}`} variant="dark">
              {done.get(next.id)?.status === "started" ? t({ ar: "أكمل الدرس", en: "Continue the lesson", fr: "Continuer la leçon" }) : t({ ar: "ابدأ الدرس التالي", en: "Start the next lesson", fr: "Leçon suivante" })}
            </ButtonLink>
            {reviews.due > 0 && (
              <ButtonLink href="/review" variant="secondary">
                {t({ ar: `راجع ${reviews.due} كلمة`, en: `Review ${reviews.due} words`, fr: `Réviser ${reviews.due} mots` })}
              </ButtonLink>
            )}
          </div>
        </div>
        {managing && (
          <Callout tone="info">
            {t({ ar: `أنت تتعلّم الآن بملف ${p.name}.`, en: `You are learning as ${p.name}.`, fr: `Vous apprenez avec le profil de ${p.name}.` })}{" "}
            <form action={switchProfile} className="inline">
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="font-semibold text-link underline">
                {t({ ar: "عودة إلى حسابي", en: "Back to my account", fr: "Revenir à mon compte" })}
              </button>
            </form>
          </Callout>
        )}
        {!p.onboarded && (
          <Callout tone="warn" title={t({ ar: "أكمل إعداد ملفك", en: "Finish setting up your profile", fr: "Terminez votre profil" })}>
            {t({ ar: "دقيقتان لاختيار مرحلتك وتحديد مستواك، ليتكيّف المسار معك.", en: "Two minutes to choose your stage and take the placement test so the path fits you.", fr: "Deux minutes pour choisir votre étape et passer le test de niveau." })}{" "}
            <Link href="/setup/profile" className="font-semibold text-link underline">
              {t({ ar: "ابدأ الإعداد", en: "Start setup", fr: "Commencer" })}
            </Link>
          </Callout>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <WeeklyActivity
            days={week}
            title={t({ ar: "نشاط الأسبوع", en: "This week's activity", fr: "Activité de la semaine" })}
            emptyLabel={t({ ar: "أنهِ درساً لترسم أسبوعك هنا.", en: "Finish a lesson to draw your week here.", fr: "Terminez une leçon pour remplir votre semaine." })}
            minLabel={t({ ar: "د", en: "min", fr: "min" })}
          />
          <ScoreRing
            value={stats.avgScore}
            title={t({ ar: "متوسط التحقق الختامي", en: "Exit-check average", fr: "Moyenne des contrôles" })}
            caption={t({
              ar: `${stats.completed} من ${stats.available} دروس مكتملة`,
              en: `${stats.completed} of ${stats.available} lessons completed`,
              fr: `${stats.completed} sur ${stats.available} leçons terminées`,
            })}
          />
          <PathRing
            done={pathDone}
            total={pathLessons.length}
            title={<span lang="en">{path.name}</span>}
            caption={t({ ar: "دروس مسارك المنجزة", en: "Lessons done on your path", fr: "Leçons faites sur votre parcours" })}
          />
        </div>

        <Accomplishments
          title={t({ ar: "الإنجازات", en: "Accomplishments", fr: "Réussites" })}
          pick={(l) => pick(locale, l)}
          awards={awards}
        />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Panel title={<span lang="en">{path.name}</span>} aside={<Link href="/path" className="text-[13px] text-link hover:underline">{t({ ar: "كل المسارات", en: "All paths", fr: "Tous les parcours" })}</Link>}>
            <ProgressBar value={(pathDone / Math.max(1, pathLessons.length)) * 100} label={t({ ar: `${pathDone} من ${pathLessons.length} دروس`, en: `${pathDone} of ${pathLessons.length} lessons`, fr: `${pathDone} sur ${pathLessons.length} leçons` })} />
            <ol className="mt-5 divide-y divide-rule border-y border-rule bg-white">
              {path.lessons.map((id) => {
                const l = lessonById(id);
                const st = done.get(id)?.status;
                return (
                  <li key={id} className="flex items-center gap-3 px-3 py-2.5 text-[14px]">
                    <span className="w-9 shrink-0 text-[12px] font-semibold text-muted">{id}</span>
                    {l ? (
                      <Link href={`/lessons/${l.slug}`} className={`flex-1 hover:underline ${id === next.id ? "font-semibold text-text" : "text-link"}`} lang="en">
                        {l.title}
                      </Link>
                    ) : (
                      <span className="flex-1 text-muted">{t({ ar: "قيد الإعداد", en: "In preparation", fr: "En préparation" })}</span>
                    )}
                    {st === "completed" ? <Badge tone="brand">{Math.round((done.get(id)?.score ?? 0) * 100)}%</Badge> : st === "started" ? <Badge tone="green">{t({ ar: "جارٍ", en: "In progress", fr: "En cours" })}</Badge> : null}
                  </li>
                );
              })}
            </ol>
          </Panel>

          <div className="space-y-6">
            <Panel title={t({ ar: "بيانات الملف", en: "Profile details", fr: "Détails du profil" })}>
              <div className="flex items-center gap-4">
                <Avatar name={p.name} fileId={p.avatarFileId} size="lg" className="size-14 text-lg" />
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">{p.name}</p>
                  <p className="truncate text-sm text-muted" dir="ltr">{session.user.email}</p>
                  <p className="mt-0.5 text-xs text-muted">{session.user.roles.map((r) => pick(locale, ROLES[r].name)).join(" · ")}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <ButtonLink href="/profile" size="sm">{t({ ar: "إدارة الملف", en: "Manage profile", fr: "Gérer le profil" })}</ButtonLink>
                <ButtonLink href="/subscription" variant="secondary" size="sm">{t({ ar: "اشتراكي", en: "My plan", fr: "Mon abonnement" })}</ButtonLink>
              </div>
            </Panel>

            <Panel title={t({ ar: "المراجعة اليوم", en: "Today's review", fr: "Révision du jour" })}>
              <p className="text-[14px] text-muted">
                {reviews.total === 0
                  ? t({ ar: "أنهِ درساً لتدخل مفرداته المراجعة المتباعدة.", en: "Finish a lesson and its words enter spaced review.", fr: "Terminez une leçon pour réviser son vocabulaire." })
                  : t({ ar: `${reviews.due} مستحقة الآن · ${reviews.mastered} متقنة من ${reviews.total}`, en: `${reviews.due} due now · ${reviews.mastered} of ${reviews.total} mastered`, fr: `${reviews.due} à revoir · ${reviews.mastered} sur ${reviews.total} maîtrisés` })}
              </p>
              {reviews.due > 0 && <div className="mt-4"><ButtonLink href="/review" size="sm">{t({ ar: "ابدأ المراجعة", en: "Start review", fr: "Réviser" })}</ButtonLink></div>}
            </Panel>

            <Panel title={t({ ar: "واجبات القسم", en: "Class assignments", fr: "Devoirs de classe" })}>
              {classes.length === 0 ? (
                <p className="text-[14px] text-muted">
                  {t({ ar: "هل أعطاك أستاذك رمز قسم؟", en: "Did your teacher give you a class code?", fr: "Votre enseignant vous a donné un code ?" })}{" "}
                  <Link href="/profile#class" className="text-link underline">
                    {t({ ar: "انضم إلى قسم", en: "Join a class", fr: "Rejoindre une classe" })}
                  </Link>
                </p>
              ) : assignments.length === 0 ? (
                <p className="text-[14px] text-muted">{t({ ar: "لا واجبات حالياً.", en: "No assignments right now.", fr: "Aucun devoir pour l'instant." })}</p>
              ) : (
                <ul className="space-y-2 text-[14px]">
                  {assignments.map((a) => {
                    const overdue = a.dueAt && new Date(a.dueAt).getTime() < now && done.get(a.lessonId)?.status !== "completed";
                    return (
                      <li key={a.$id} className="flex flex-wrap items-center justify-between gap-2">
                        <Link href={`/lessons/${slugForId(a.lessonId) ?? ""}`} className="text-link hover:underline">
                          {a.title}
                        </Link>
                        <span className="flex items-center gap-1.5">
                          {done.get(a.lessonId)?.status === "completed" && <Badge tone="brand">{t({ ar: "أُنجز", en: "Done", fr: "Fait" })}</Badge>}
                          {a.dueAt && <Badge tone={overdue ? "danger" : "muted"}>{new Date(a.dueAt).toLocaleDateString(locale)}</Badge>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            <Panel title={t({ ar: "آخر تقييمات الأستاذ", en: "Latest teacher feedback", fr: "Derniers retours" })}>
              {feedback.length === 0 ? (
                <EmptyState>{t({ ar: "سيظهر هنا تقييم أعمالك المرسلة.", en: "Feedback on the work you send will appear here.", fr: "Les retours sur vos travaux apparaîtront ici." })}</EmptyState>
              ) : (
                <ul className="space-y-3 text-[14px]">
                  {feedback.map((f) => (
                    <li key={f.$id} className="border-b border-rule pb-3 last:border-b-0">
                      <p className="font-semibold">
                        {f.lessonId} · {f.grade}/100
                      </p>
                      {f.feedback && <p className="mt-1 text-muted">{f.feedback}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>

        <Panel title={t({ ar: "مسارات أخرى", en: "Other paths", fr: "Autres parcours" })}>
          <ul className="grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2 lg:grid-cols-3">
            {paths
              .filter((x) => x.id !== path.id)
              .map((x) => (
                <li key={x.id}>
                  <Link href={`/path#${x.id}`} className="text-link hover:underline" lang="en">
                    {x.name}
                  </Link>{" "}
                  <span className="text-muted" lang="en">
                    · {x.audience}
                  </span>
                </li>
              ))}
          </ul>
        </Panel>
      </Page>
      </LearnShell>
    </>
  );
}
