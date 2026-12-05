import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Page, Section } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { PracticeList } from "@/components/learn/Exercises";
import { getSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { getLesson, lessons } from "@/lib/library";
import { progressFor } from "@/lib/learn/data";
import { safe } from "@/lib/db";

export async function generateMetadata({ params }: PageProps<"/[locale]/practice">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "التمارين", en: "Practice", fr: "Exercices" }) };
}

export default async function PracticePage({ params, searchParams }: PageProps<"/[locale]/practice">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const progress = session ? await safe(() => progressFor(session.active.$id), []) : [];
  const weakest = [...progress].filter((p) => p.status === "completed").sort((a, b) => (a.score ?? 0) - (b.score ?? 0))[0];
  const chosen = getLesson(String(sp.lesson ?? "")) ?? (weakest ? getLesson(weakest.lessonId) : null) ?? lessons[0];
  const items = [...chosen.practice, ...chosen.exitCheck];

  return (
    <>
      <HeroBanner
        title={t({ ar: "التمارين", en: "Practice", fr: "Exercices" })}
        description={t({
          ar: "تمارين قصيرة مع تصحيح فوري. نقترح الدرس الذي كانت نتيجتك فيه الأضعف.",
          en: "Short exercises with instant feedback. We suggest the lesson where your score was lowest.",
          fr: "Des exercices courts corrigés immédiatement. Nous proposons la leçon où votre score était le plus faible.",
        })}
      />
      <LearnShell active="/practice">
      <Page>
        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <nav aria-label={t({ ar: "اختر درساً", en: "Choose a lesson", fr: "Choisir une leçon" })}>
            <ul className="max-h-[70vh] divide-y divide-rule overflow-y-auto border border-rule text-[14px]">
              {lessons.map((l) => (
                <li key={l.id}>
                  <Link
                    href={`/practice?lesson=${l.id}`}
                    aria-current={l.id === chosen.id ? "page" : undefined}
                    className={`flex gap-2 px-3 py-2 ${l.id === chosen.id ? "bg-chrome text-white" : "bg-white hover:bg-panel"}`}
                    lang="en"
                  >
                    <span className="w-8 shrink-0 text-[12px] opacity-70">{l.id}</span>
                    <span className="truncate">{l.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Section
            title={`${chosen.id} · ${chosen.title}`}
            description={t({ ar: `${items.length} تمارين · المستوى ${chosen.cefr}`, en: `${items.length} exercises · level ${chosen.cefr}`, fr: `${items.length} exercices · niveau ${chosen.cefr}` })}
            aside={<Link href={`/lessons/${chosen.slug}`} className="text-[14px] text-link hover:underline">{t({ ar: "افتح الدرس", en: "Open the lesson", fr: "Ouvrir la leçon" })}</Link>}
          >
            <PracticeList key={chosen.id} items={items} />
          </Section>
        </div>
      </Page>
      </LearnShell>
    </>
  );
}
