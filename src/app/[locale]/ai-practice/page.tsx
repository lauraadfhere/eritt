import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Callout, Page, Section } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { Tutor } from "@/components/learn/Tutor";
import { Markdown } from "@/components/learn/Markdown";
import { getSession, isChildProfile } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { getLesson, lessons } from "@/lib/library";

export async function generateMetadata({ params }: PageProps<"/[locale]/ai-practice">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "تدريب المحادثة", en: "Conversation practice", fr: "Conversation" }) };
}

export default async function AiPracticePage({ params, searchParams }: PageProps<"/[locale]/ai-practice">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const lesson = getLesson(String(sp.lesson ?? "")) ?? lessons[0];
  const brief = lesson.steps.find((s) => s.n === 7)?.body ?? "";
  const child = session && isChildProfile(session.active);

  return (
    <>
      <HeroBanner
        title={t({ ar: "تدريب المحادثة", en: "Conversation practice", fr: "S'entraîner à la conversation" })}
        description={t({
          ar: "محادثة قصيرة بمستوى الدرس، يبقى فيها الشريك في دوره، ثم تصحيح واحد في النهاية بلغة الدعم.",
          en: "A short conversation at the lesson level: the partner stays in character, then gives one correction at the end in your support language.",
          fr: "Une courte conversation au niveau de la leçon, avec une correction finale dans votre langue d'appui.",
        })}
      />
      <LearnShell active="/ai-practice">
      <Page>
        <Callout tone="note">
          {child
            ? t({ ar: "في حسابات الأطفال نستخدم محادثات مبرمجة فقط، دون ذكاء اصطناعي حر.", en: "Child profiles use scripted conversations only, with no open AI chat.", fr: "Les profils enfants utilisent uniquement des conversations scénarisées." })
            : t({ ar: "قد يخطئ الشريك. لا تشارك معلومات شخصية، ويمكنك الإبلاغ عن أي رد من صفحة الدرس.", en: "The partner can make mistakes. Do not share personal information; you can report any reply from the lesson page.", fr: "Le partenaire peut se tromper. Ne partagez pas d'informations personnelles." })}
        </Callout>
        {/* Chat docked at the start edge; the situation list sits opposite. */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
          <Section title={`${lesson.id} · ${lesson.title}`} description={lesson.localContext}>
            <div className="mb-5 border border-rule bg-panel px-4 py-3" lang="en" dir="ltr">
              <Markdown source={brief} className="text-[14px]" />
            </div>
            <Tutor lessonId={lesson.id} />
          </Section>
          <nav aria-label={t({ ar: "اختر موقفاً", en: "Choose a situation", fr: "Choisir une situation" })}>
            <ul className="max-h-[70vh] divide-y divide-rule overflow-y-auto border border-rule text-[14px]">
              {lessons.map((l) => (
                <li key={l.id}>
                  <Link href={`/ai-practice?lesson=${l.id}`} aria-current={l.id === lesson.id ? "page" : undefined} className={`flex gap-2 px-3 py-2 ${l.id === lesson.id ? "bg-chrome text-white" : "bg-white hover:bg-panel"}`} lang="en">
                    <span className="w-8 shrink-0 text-[12px] opacity-70">{l.id}</span>
                    <span className="truncate">{l.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Page>
      </LearnShell>
    </>
  );
}
