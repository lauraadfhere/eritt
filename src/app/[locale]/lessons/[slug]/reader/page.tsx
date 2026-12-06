import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileText, MonitorPlay, Presentation } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs, Page } from "@/components/ui";
import { SlideDeck } from "@/components/learn/SlideDeck";
import { ActivityTracker } from "@/components/learn/ActivityTracker";
import { DocReader } from "@/components/media/DocReader";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import { getLesson } from "@/lib/library";
import { buildSlides } from "@/lib/learn/slides";
import { resolveMedia } from "@/lib/media";
import { getSession } from "@/lib/session";
import { Query, list, safe } from "@/lib/db";
import { localize, pick } from "@/lib/content/types";
import type { ClassRow, Material } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/lessons/[slug]/reader">): Promise<Metadata> {
  const { locale, slug } = await params;
  const lesson = getLesson(slug);
  return { title: lesson ? `${lesson.title} · ${pick(locale, { ar: "القارئ", en: "Reader", fr: "Lecteur" })}` : "Reader" };
}

const VIEWS = ["slides", "pdf", "video"] as const;

// Lesson reader: PowerPoint-style slides, the printable PDF handout in the
// browser's PDF reader, and class videos the teacher attached to this lesson.
export default async function LessonReaderPage({ params, searchParams }: PageProps<"/[locale]/lessons/[slug]/reader">) {
  const { locale, slug } = await params;
  const sp = await searchParams;
  const lesson = getLesson(slug);
  if (!lesson) notFound();
  const t = localize(locale);
  const view = VIEWS.find((v) => v === sp.view) ?? "slides";
  const session = await getSession();
  const support = (session?.active.supportLanguage ?? (locale === "fr" ? "fr" : "ar")) === "fr" ? "fr" : "ar";

  const classes = session
    ? await safe(() => list<ClassRow>("classes", [Query.contains("learnerIds", session.active.$id), Query.limit(10)]), [])
    : [];
  const videos = classes.length
    ? await safe(() => list<Material>("materials", [Query.equal("classId", classes.map((c) => c.$id)), Query.equal("lessonId", lesson.id), Query.equal("kind", "video"), Query.limit(10)]), [])
    : [];
  const pick_ = typeof sp.video === "string" ? videos.find((v) => v.$id === sp.video) : undefined;
  const current = pick_ ?? videos[0];

  const tabs = [
    { key: "slides", Icon: Presentation, label: t({ ar: "الشرائح", en: "Slides", fr: "Diapositives" }) },
    { key: "pdf", Icon: FileText, label: t({ ar: "ملف PDF", en: "PDF handout", fr: "Fiche PDF" }) },
    { key: "video", Icon: MonitorPlay, label: `${t({ ar: "فيديو", en: "Video", fr: "Vidéo" })}${videos.length ? ` (${videos.length})` : ""}` },
  ] as const;
  const pdfSrc = `/${locale}/lessons/${lesson.slug}/handout`;

  return (
    <>
      {session && <ActivityTracker type="reader" refKey={`${slug}:${view}`} />}
      <Page>
        <Breadcrumbs items={[{ label: t({ ar: "الدروس", en: "Lessons", fr: "Leçons" }), href: "/lessons" }, { label: lesson.title, href: `/lessons/${lesson.slug}` }, { label: t({ ar: "القارئ", en: "Reader", fr: "Lecteur" }) }]} />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-widest text-muted" dir="ltr">{lesson.id} · {lesson.cefr} · {lesson.duration}</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-ink" lang="en">{lesson.title}</h1>
          </div>
          <nav aria-label={t({ ar: "طريقة العرض", en: "View", fr: "Affichage" })} className="flex border border-ink">
            {tabs.map(({ key, Icon, label }) => (
              <Link
                key={key}
                href={`/lessons/${lesson.slug}/reader?view=${key}`}
                aria-current={view === key ? "page" : undefined}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-bold transition ${view === key ? "bg-ink text-sun" : "bg-white text-ink hover:bg-sun-soft"}`}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {view === "slides" && (
          <>
            <SlideDeck
              slides={buildSlides(lesson, support)}
              lessonId={lesson.id}
              signedIn={Boolean(session)}
              labels={{
                prev: t({ ar: "السابق", en: "Previous", fr: "Précédent" }),
                next: t({ ar: "التالي", en: "Next", fr: "Suivant" }),
                notes: t({ ar: "ملاحظات المقدّم", en: "Speaker notes", fr: "Notes" }),
                thumbs: t({ ar: "المصغّرات", en: "Thumbnails", fr: "Miniatures" }),
                fullscreen: t({ ar: "ملء الشاشة", en: "Fullscreen", fr: "Plein écran" }),
                play: t({ ar: "قراءة صوتية تلقائية", en: "Read aloud & autoplay", fr: "Lecture audio" }),
                pause: t({ ar: "إيقاف", en: "Pause", fr: "Pause" }),
                myNote: t({ ar: "ملاحظتي على هذه الشريحة", en: "My note on this slide", fr: "Ma note" }),
                save: t({ ar: "احفظ في ملاحظاتي", en: "Save to my notes", fr: "Enregistrer" }),
                saved: t({ ar: "حُفظت ✓", en: "Saved ✓", fr: "Enregistré ✓" }),
                signIn: t({ ar: "سجّل الدخول لحفظ ملاحظاتك.", en: "Sign in to save notes.", fr: "Connectez-vous pour enregistrer." }),
                reveal: t({ ar: "أظهر الإجابة", en: "Show answer", fr: "Voir la réponse" }),
              }}
            />
            <p className="text-[12.5px] text-muted" dir="auto">
              {t({ ar: "اختصارات: ← → للتنقل، F ملء الشاشة، N الملاحظات، T المصغّرات.", en: "Shortcuts: ← → to navigate, F fullscreen, N notes, T thumbnails.", fr: "Raccourcis : ← → naviguer, F plein écran, N notes, T miniatures." })}
            </p>
          </>
        )}

        {view === "pdf" && (
          <DocReader
            src={pdfSrc}
            title={`${lesson.id} · ${lesson.title}`}
            download={`${pdfSrc}?download=1`}
            labels={{ fullscreen: t({ ar: "ملء الشاشة", en: "Fullscreen", fr: "Plein écran" }), download: t({ ar: "تحميل", en: "Download", fr: "Télécharger" }), open: t({ ar: "فتح", en: "Open", fr: "Ouvrir" }) }}
          />
        )}

        {view === "video" &&
          (current ? (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div>
                <VideoPlayer embed={resolveMedia(current.url, "video")} title={current.title} storageKey={`ile_video_${current.$id}`} />
                <h2 className="mt-3 font-display text-[20px] font-bold text-ink">{current.title}</h2>
                {current.note && <p className="mt-1 text-[14px] text-muted whitespace-pre-wrap">{current.note}</p>}
              </div>
              {videos.length > 1 && (
                <ul className="space-y-2">
                  {videos.map((v) => (
                    <li key={v.$id}>
                      <Link href={`/lessons/${lesson.slug}/reader?view=video&video=${v.$id}`} className={`flex items-center gap-2 border p-3 text-[14px] font-semibold ${v.$id === current.$id ? "border-ink bg-sun" : "border-rule hover:border-ink"}`}>
                        <MonitorPlay className="size-4 shrink-0" aria-hidden />
                        {v.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="border border-dashed border-ink/30 bg-panel p-10 text-center">
              <MonitorPlay className="mx-auto size-10 text-muted" aria-hidden />
              <p className="mt-3 font-display text-[19px] font-bold text-ink">{t({ ar: "لا يوجد فيديو لهذا الدرس بعد", en: "No video for this lesson yet", fr: "Pas encore de vidéo" })}</p>
              <p className="mt-1 text-[14px] text-muted">{t({ ar: "يظهر هنا أي فيديو يضيفه أستاذك لهذا الدرس.", en: "Any video your teacher attaches to this lesson appears here.", fr: "Les vidéos ajoutées par votre enseignant apparaîtront ici." })}</p>
            </div>
          ))}
      </Page>
    </>
  );
}
