import type { Metadata } from "next";
import { ButtonLink, EmptyState, Page, StatGrid } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { ReviewDeck } from "@/components/learn/ReviewDeck";
import { requireSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { dueReviews, reviewCounts } from "@/lib/learn/data";

export async function generateMetadata({ params }: PageProps<"/[locale]/review">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "المراجعة", en: "Review", fr: "Révision" }) };
}

export default async function ReviewPage({ params }: PageProps<"/[locale]/review">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await requireSession();
  const [due, counts] = await Promise.all([dueReviews(session.active.$id, 30), reviewCounts(session.active.$id)]);

  return (
    <>
      <HeroBanner
        title={t({ ar: "المراجعة المتباعدة", en: "Spaced review", fr: "Révision espacée" })}
        description={t({
          ar: "كلمات دروسك المكتملة تعود في الوقت المناسب: ما تتقنه يتباعد، وما تنساه يعود قريباً.",
          en: "Words from your completed lessons come back at the right time: what you know spaces out, what you forget returns soon.",
          fr: "Le vocabulaire de vos leçons revient au bon moment : ce que vous savez s'espace, ce que vous oubliez revient vite.",
        })}
      />
      <LearnShell active="/review">
      <Page>
        <StatGrid
          items={[
            { label: t({ ar: "مستحقة الآن", en: "Due now", fr: "À revoir" }), value: String(counts.due) },
            { label: t({ ar: "كل البطاقات", en: "All cards", fr: "Toutes les cartes" }), value: String(counts.total) },
            { label: t({ ar: "متقنة (٢١ يوماً+)", en: "Mastered (21+ days)", fr: "Maîtrisées (21 j+)" }), value: String(counts.mastered) },
            { label: t({ ar: "أيام متتالية", en: "Day streak", fr: "Série" }), value: String(session.active.streakDays) },
          ]}
        />
        {counts.total === 0 ? (
          <EmptyState action={<ButtonLink href="/lessons">{t({ ar: "افتح الدروس", en: "Open the lessons", fr: "Voir les leçons" })}</ButtonLink>}>
            {t({ ar: "لا بطاقات بعد. أنهِ التحقق الختامي لأي درس لتدخل مفرداته هنا.", en: "No cards yet. Finish any lesson's exit check and its words arrive here.", fr: "Pas encore de cartes. Terminez une leçon pour ajouter son vocabulaire." })}
          </EmptyState>
        ) : (
          <ReviewDeck cards={due.map((d) => ({ id: d.$id, front: d.front, back: d.back, lessonId: d.lessonId }))} />
        )}
      </Page>
      </LearnShell>
    </>
  );
}
