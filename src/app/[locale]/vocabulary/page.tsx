import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, DataTable, Page, PageHeader, ProgressBar } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { pastMistakes, vocabulary } from "@/lib/content/learn";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/vocabulary">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "المفردات والمراجعة", en: "Vocabulary and review" })} · I love English` };
}

export default async function VocabularyPage({ params }: PageProps<"/[locale]/vocabulary">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const dueToday = vocabulary.filter((word) => word.due.en === "Today").length;

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "مراجعة متباعدة", en: "Spaced review" })}
        title={t({ ar: "المفردات والمراجعة", en: "Vocabulary and review" })}
        subtitle={t({
          ar: "الكلمات التي حفظتها والأخطاء التي تكررت. راجع القليل كل يوم بدل الكثير مرة واحدة.",
          en: "The words you saved and the mistakes that repeated. Review a little every day instead of a lot at once.",
        })}
      >
        <ButtonLink href="/practice">{t({ ar: "تمرين على الكلمات", en: "Practise these words" })}</ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <Callout tone="info">
          {t({ ar: "كلمات مستحقة اليوم:", en: "Words due today:" })} <strong>{dueToday}</strong>{" "}
          {t({ ar: "من أصل", en: "out of" })} {vocabulary.length}
        </Callout>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">{t({ ar: "كلماتي", en: "My words" })}</h2>
          <div className="mt-4">
            <DataTable
              columns={[
                t({ ar: "الكلمة", en: "Word" }),
                t({ ar: "المعنى", en: "Meaning" }),
                t({ ar: "مثال", en: "Example" }),
                t({ ar: "القوة", en: "Strength" }),
                t({ ar: "المراجعة", en: "Review" }),
              ]}
              rows={vocabulary.map((word) => [
                <span key={word.en} dir="ltr" className="font-semibold">{word.en}</span>,
                word.ar,
                <span key={`${word.en}-ex`} dir="ltr" className="text-muted">{word.example}</span>,
                <div key={`${word.en}-s`} className="w-28">
                  <ProgressBar value={(word.strength / 5) * 100} />
                </div>,
                t(word.due),
              ])}
            />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-primary-dark">
            {t({ ar: "أخطاء سابقة", en: "Past mistakes" })}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {t({
              ar: "كل خطأ هنا جاء من تمرين سابق. تدرّب عليه مرة أخرى ثم سيختفي تدريجياً.",
              en: "Every mistake here came from an earlier exercise. Practise it again and it fades away.",
            })}
          </p>
          <ul className="mt-4 space-y-3">
            {pastMistakes.map((mistake) => (
              <li key={mistake.wrong} className="rounded-2xl border border-line p-4 text-sm">
                <p className="text-xs font-semibold text-muted">{t(mistake.lesson)}</p>
                <p className="mt-2 line-through decoration-red-400" dir="ltr">
                  {mistake.wrong}
                </p>
                <p className="mt-1 font-semibold text-green" dir="ltr">
                  {mistake.right}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <ButtonLink href="/practice" variant="secondary">
              {t({ ar: "أعد التمرين", en: "Redo the exercise" })}
            </ButtonLink>
          </div>
        </section>
      </Page>
    </>
  );
}
