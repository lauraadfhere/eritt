import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { Quiz, type QuizItem } from "@/components/learn/Quiz";
import { lessons, pastMistakes } from "@/lib/content/learn";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/practice">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "التمارين والاختبارات", en: "Exercises and quizzes" })} · I love English` };
}

const rules: Record<string, { ar: string; en: string }> = {
  "hello-my-name": {
    ar: "مع الاسم المفرد نستخدم is: My name is Amina، وليس My name am.",
    en: "With a singular name we use is: My name is Amina, not My name am.",
  },
  "at-the-market": {
    ar: "للسؤال عن السعر نقول How much is this? وللعدد How many kilos?",
    en: "For a price we ask How much is this? and for a count How many kilos?",
  },
  "a-visit-to-the-casbah": {
    ar: "في الحديث عن الماضي نضيف ed للأفعال المنتظمة: visit ← visited.",
    en: "For the past we add ed to regular verbs: visit becomes visited.",
  },
};

export default async function PracticePage({ params }: PageProps<"/[locale]/practice">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  const items: QuizItem[] = [
    ...Object.values(lessons).map((lesson) => ({
      question: t(lesson.practice.question),
      options: lesson.practice.options,
      answer: lesson.practice.answer,
      explanation: t(rules[lesson.slug] ?? {
        ar: "راجع الشرح في الدرس ثم أعد المحاولة.",
        en: "Review the lesson explanation, then try again.",
      }),
    })),
    ...pastMistakes.map((mistake) => ({
      question: t({ ar: "اختر الجملة الصحيحة:", en: "Choose the correct sentence:" }),
      options: [mistake.wrong, mistake.right],
      answer: 1,
      explanation: `${t({ ar: "الصيغة الصحيحة", en: "The correct form" })}: "${mistake.right}" — ${t(mistake.lesson)}.`,
    })),
  ];

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "تمارين قصيرة", en: "Short exercises" })}
        title={t({ ar: "التمارين والاختبارات", en: "Exercises and quizzes" })}
        subtitle={t({
          ar: "ستة أسئلة من دروسك. تحقق من كل إجابة لترى التصحيح والشرح مباشرة، ثم أعد المحاولة.",
          en: "Six questions from your lessons. Check each answer to see the correction and explanation, then try again.",
        })}
      >
        <ButtonLink href="/vocabulary" variant="secondary">
          {t({ ar: "مراجعة المفردات", en: "Review vocabulary" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <Callout tone="info">
          {t({
            ar: "الشرح يظهر بعد كل إجابة، وليس في النهاية فقط، حتى تفهم الخطأ في وقته.",
            en: "The explanation appears after each answer, not only at the end, so you understand the mistake right away.",
          })}
        </Callout>

        <Quiz items={items} title={t({ ar: "تمرين اليوم", en: "Today's exercise" })} />

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/vocabulary">{t({ ar: "كلماتي وأخطائي", en: "My words and mistakes" })}</ButtonLink>
          <ButtonLink href="/progress" variant="secondary">
            {t({ ar: "عرض تقدّمي", en: "View progress" })}
          </ButtonLink>
        </div>
      </Page>
    </>
  );
}
