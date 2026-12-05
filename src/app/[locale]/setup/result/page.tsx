import type { Metadata } from "next";
import { ButtonLink, KeyValueList, Page, PageHeader, Section } from "@/components/ui";
import { SetupSteps } from "@/components/learn/SetupSteps";
import { placementItems } from "@/lib/learn/placement";
import { lessonById, pathFor, slugForId } from "@/lib/library";
import { readGuestProfile } from "@/lib/learner/profile";
import { getSession } from "@/lib/session";
import { localize, type Localized } from "@/lib/content/types";
import { Link } from "@/i18n/navigation";

const levelText: Record<string, Localized> = {
  A1: { ar: "مبتدئ: تفهم وتستعمل عبارات يومية بسيطة.", en: "Beginner: you understand and use simple everyday phrases.", fr: "Débutant : expressions simples du quotidien." },
  A2: { ar: "ما قبل المتوسط: تتواصل في مواقف يومية مألوفة.", en: "Elementary: you manage familiar everyday situations.", fr: "Élémentaire : situations familières du quotidien." },
  B1: { ar: "متوسط: تتعامل مع العمل والدراسة والسفر بثقة.", en: "Intermediate: you handle work, study and travel with confidence.", fr: "Intermédiaire : travail, études et voyages avec aisance." },
  B2: { ar: "فوق المتوسط: تناقش وتكتب بوضوح في مواضيع متنوعة.", en: "Upper intermediate: you discuss and write clearly on many topics.", fr: "Intermédiaire avancé : vous argumentez clairement." },
};

export async function generateMetadata({ params }: PageProps<"/[locale]/setup/result">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "نتيجة تحديد المستوى", en: "Placement result", fr: "Résultat du test" }) };
}

export default async function ResultPage({ params, searchParams }: PageProps<"/[locale]/setup/result">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const guest = await readGuestProfile();
  const level = (session?.active.cefrCurrent ?? guest.level ?? String(sp.level ?? "A1")) as string;
  const score = session?.active.placementScore ?? guest.score ?? Number(sp.score ?? 0);
  const path = pathFor({ ageStage: session?.active.ageStage ?? guest.age, goal: session?.active.goal ?? guest.goal, cefrCurrent: level });
  const firstId = path.lessons.find((id) => lessonById(id));

  return (
    <>
      <PageHeader title={`${t({ ar: "مستواك", en: "Your level", fr: "Votre niveau" })}: ${level}`} subtitle={t(levelText[level] ?? levelText.A1)} />
      <Page narrow>
        <SetupSteps current={2} />
        <KeyValueList
          items={[
            { label: t({ ar: "النتيجة", en: "Score", fr: "Score" }), value: `${score} / ${placementItems.length}` },
            { label: t({ ar: "المستوى (CEFR)", en: "Level (CEFR)", fr: "Niveau (CECRL)" }), value: level },
            { label: t({ ar: "المسار المقترح", en: "Suggested path", fr: "Parcours suggéré" }), value: <span lang="en">{path.name}</span> },
          ]}
        />
        <Section title={t({ ar: "أول دروسك", en: "Your first lessons", fr: "Vos premières leçons" })}>
          <ol className="divide-y divide-rule border-y border-rule">
            {path.lessons.slice(0, 4).map((id) => {
              const l = lessonById(id);
              return (
                <li key={id} className="flex items-center gap-3 py-3 text-[15px]">
                  <span className="w-10 text-[13px] font-semibold text-muted">{id}</span>
                  {l ? (
                    <Link href={`/lessons/${l.slug}`} className="text-link hover:underline" lang="en">
                      {l.title}
                    </Link>
                  ) : (
                    <span className="text-muted">{t({ ar: "قيد الإعداد", en: "In preparation", fr: "En préparation" })}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </Section>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/setup/mode">{t({ ar: "اختر طريقة التعلّم", en: "Choose a learning mode", fr: "Choisir un mode" })}</ButtonLink>
          {firstId && (
            <ButtonLink href={`/lessons/${slugForId(firstId)}`} variant="secondary">
              {t({ ar: "ابدأ أول درس الآن", en: "Start the first lesson now", fr: "Commencer la première leçon" })}
            </ButtonLink>
          )}
          <ButtonLink href="/setup/placement" variant="ghost">
            {t({ ar: "أعد الاختبار", en: "Retake the test", fr: "Refaire le test" })}
          </ButtonLink>
        </div>
      </Page>
    </>
  );
}
