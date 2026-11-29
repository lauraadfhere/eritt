import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Callout, Page, PageHeader } from "@/components/ui";
import { placement } from "@/lib/content/learn";
import { readProfile } from "@/lib/learner/profile";
import { submitPlacementAction } from "@/lib/learner/actions";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/setup/placement">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)(placement.title)} · I love English` };
}

export default async function PlacementPage({
  params,
  searchParams,
}: PageProps<"/[locale]/setup/placement">) {
  const { locale } = await params;
  const query = await searchParams;
  const t = localize(locale);
  const profile = await readProfile();

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "إعداد الملف", en: "Profile setup" })}
        backHref="/setup/profile"
        eyebrow={t({ ar: "الخطوة ٢ من ٣", en: "Step 2 of 3" })}
        title={t(placement.title)}
        subtitle={t(placement.subtitle)}
      />

      <Page>
        {query.error === "missing" && (
          <Callout tone="warn">
            {t({ ar: "أجب عن الأسئلة الستة كلها قبل الإرسال.", en: "Answer all six questions before submitting." })}
          </Callout>
        )}

        {profile.level && (
          <Callout tone="info">
            {t({
              ar: "لديك نتيجة محفوظة بالفعل.",
              en: "You already have a saved result.",
            })}{" "}
            <Link href="/setup/result" className="font-semibold underline underline-offset-4">
              {t({ ar: "اعرضها", en: "View it" })}
            </Link>{" "}
            {t({ ar: "أو أعد الاختبار لتحديثها.", en: "or retake the test to update it." })}
          </Callout>
        )}

        <form action={submitPlacementAction} className="mx-auto max-w-3xl space-y-5">
          <input type="hidden" name="locale" value={locale} />

          {placement.questions.map((question, index) => (
            <fieldset key={question.prompt.en} className="rounded-2xl border border-line bg-white p-5">
              <legend className="px-1 text-sm font-bold text-primary-dark">
                {index + 1}. {t(question.prompt)}
              </legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {question.options.map((option, optionIndex) => (
                  <label
                    key={option}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm has-checked:border-primary has-checked:bg-primary/5"
                    dir="ltr"
                  >
                    <input
                      type="radio"
                      name={`q${index}`}
                      value={optionIndex}
                      required
                      className="accent-primary"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-primary px-7 py-3 text-sm font-bold text-white transition hover:bg-primary-dark"
            >
              {t({ ar: "أرسل الأجوبة", en: "Submit answers" })}
            </button>
            <span className="text-xs text-muted">
              {t({
                ar: "لا توجد درجة رسوب. النتيجة تقترح نقطة بداية فقط.",
                en: "There is no pass or fail. The result only suggests a starting point.",
              })}
            </span>
          </div>
        </form>
      </Page>
    </>
  );
}
