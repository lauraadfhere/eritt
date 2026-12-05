import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { ButtonLink, Callout, DataTable, Page, PageHeader } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { professions } from "@/lib/content/public";
import { lessonById, type Lesson } from "@/lib/library";
import { localize, pick } from "@/lib/content/types";

type Track = (typeof professions.tracks)[number];

function findTrack(slug: string): Track | undefined {
  return professions.tracks.find((t) => t.slug === slug);
}

function trackLessons(track: Track): Lesson[] {
  return track.lessonIds
    .map((id) => lessonById(id))
    .filter((l): l is Lesson => Boolean(l));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tracks/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const track = findTrack(slug);
  return { title: `${track ? pick(locale, track.name) : slug} · I love English` };
}

export default async function TrackPage({ params }: PageProps<"/[locale]/tracks/[slug]">) {
  const { locale, slug } = await params;
  const track = findTrack(slug);
  if (!track) notFound();

  const t = localize(locale);
  const trackLessonList = trackLessons(track);

  const vocab = new Map<string, { en: string; ar: string; fr: string }>();
  const sentences: string[] = [];
  for (const lesson of trackLessonList) {
    for (const row of lesson.vocabulary) if (!vocab.has(row.en)) vocab.set(row.en, row);
    for (const item of lesson.practice) if (sentences.length < 8) sentences.push(item.prompt);
  }
  const vocabulary = [...vocab.values()].slice(0, 24);
  const dialogue = trackLessonList.flatMap((l) => l.dialogue).slice(0, 12);

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "المهن والحرف", en: "Professions and crafts" })}
        backHref="/professions"
        eyebrow={t({ ar: "مسار مهني", en: "Professional track" })}
        title={t(track.name)}
        subtitle={t({
          ar: "مصطلحات وجمل من دروس المنصة الحقيقية، ثم محادثة عمل محاكاة.",
          en: "Terms and sentences from the platform's real lessons, then a simulated work conversation.",
        })}
      >
        <ButtonLink href="/ai-practice">{t({ ar: "جرّب المحادثة", en: "Try the conversation" })}</ButtonLink>
        <ButtonLink href="/professions" variant="secondary">
          {t({ ar: "باقي المسارات", en: "Other tracks" })}
        </ButtonLink>
      </PageHeader>

      <LearnShell>

      <Page>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold text-primary-dark">
                {t({ ar: "مصطلحات المهنة", en: "Key terms" })}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {t({
                  ar: "المصطلحات التي تتكرر في يوم العمل، بالإنجليزية والعربية والفرنسية.",
                  en: "The terms that come up in a working day, in English, Arabic and French.",
                })}
              </p>
              <div className="mt-4" dir="ltr">
                <DataTable
                  columns={["English", "العربية", "Français"]}
                  rows={vocabulary.map((term) => [term.en, term.ar, term.fr])}
                />
              </div>
            </section>

            {sentences.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-primary-dark">
                  {t({ ar: "جمل شائعة", en: "Common sentences" })}
                </h2>
                <ul className="mt-3 space-y-2" dir="ltr">
                  {sentences.map((sentence) => (
                    <li key={sentence} className="rounded-xl border border-line px-4 py-3 text-sm font-medium">
                      {sentence}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {dialogue.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-primary-dark">
                  {t({ ar: "محادثة عمل محاكاة", en: "A simulated work conversation" })}
                </h2>
                <div className="mt-3 space-y-3">
                  {dialogue.map((line, index) => (
                    <div
                      key={`${line.line}-${index}`}
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                        index % 2 === 0 ? "bg-panel" : "ms-auto bg-primary/10"
                      }`}
                    >
                      <p className="text-xs font-bold text-teal">{line.speaker}</p>
                      <p className="mt-1" dir="ltr">{line.line}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-line p-5">
              <h2 className="text-sm font-bold text-primary-dark">
                {t({ ar: "دروس هذا المسار", en: "Lessons in this track" })}
              </h2>
              <ol className="mt-3 space-y-3 text-sm">
                {trackLessonList.map((lesson, index) => (
                  <li key={lesson.id} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <span>
                      <Link
                        href={`/lessons/${lesson.slug}`}
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        {lesson.title}
                      </Link>
                      <span className="mt-0.5 block text-xs text-muted">
                        {lesson.cefr} · {lesson.duration}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <Callout tone="info" title={t({ ar: "تدريب على النطق", en: "Speaking practice" })}>
              {t({
                ar: "افتح الدرس الكامل للتدرب على النطق والاستماع والكتابة مع التصحيح الفوري.",
                en: "Open the full lesson to practise speaking, listening and writing with instant correction.",
              })}
            </Callout>

            <p className="text-xs leading-relaxed text-muted">
              {t({
                ar: "تريد مساراً لمهنة أخرى؟",
                en: "Need a track for another profession?",
              })}{" "}
              <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">
                {t({ ar: "اقترح مهنة", en: "Suggest one" })}
              </Link>
            </p>
          </aside>
        </div>
      </Page>
      </LearnShell>
    </>
  );
}

export function generateStaticParams() {
  return professions.tracks.map((t) => ({ slug: t.slug }));
}
