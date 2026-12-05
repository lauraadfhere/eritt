import type { Metadata } from "next";
import { Callout, Page, PageHeader, Submit } from "@/components/ui";
import { SetupSteps } from "@/components/learn/SetupSteps";
import { placementItems } from "@/lib/learn/placement";
import { submitPlacement } from "@/lib/actions/learn";
import { localize } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/setup/placement">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "اختبار تحديد المستوى", en: "Placement test", fr: "Test de niveau" }) };
}

export default async function PlacementPage({ params, searchParams }: PageProps<"/[locale]/setup/placement">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);

  return (
    <>
      <PageHeader
        title={t({ ar: "اختبار تحديد المستوى", en: "Placement test", fr: "Test de niveau" })}
        subtitle={t({
          ar: `${placementItems.length} سؤالاً من A1 إلى B2، في خمس دقائق تقريباً. لا بأس إن لم تعرف الجواب: اختر ما تراه أقرب.`,
          en: `${placementItems.length} questions from A1 to B2, about five minutes. It's fine not to know: choose what feels closest.`,
          fr: `${placementItems.length} questions de A1 à B2, environ cinq minutes. Choisissez ce qui vous semble le plus juste.`,
        })}
        backHref="/setup/profile"
        backLabel={t({ ar: "عنك", en: "About you", fr: "Vous" })}
      />
      <Page narrow>
        <SetupSteps current={1} />
        {sp.error === "missing" && <Callout tone="warn">{t({ ar: "أجب عن كل الأسئلة قبل الإرسال.", en: "Answer every question before submitting.", fr: "Répondez à toutes les questions." })}</Callout>}
        <form action={submitPlacement} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          {placementItems.map((item, i) => (
            <fieldset key={i} className="border border-rule bg-white p-4">
              <legend className="sr-only">
                {t({ ar: "سؤال", en: "Question", fr: "Question" })} {i + 1}
              </legend>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[16px] font-medium" lang="en" dir="ltr">
                  <span className="me-2 text-muted">{i + 1}.</span>
                  {item.prompt}
                </p>
                <span className="shrink-0 text-[12px] text-muted">{t(item.hint)}</span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3" dir="ltr">
                {item.options.map((option, o) => (
                  <label key={o} className="flex cursor-pointer items-start gap-2 border border-[#c4c4c4] px-3 py-2 text-[14px] hover:border-text has-checked:border-chrome has-checked:bg-panel" lang="en">
                    <input type="radio" name={`q${i}`} value={o} required className="mt-0.5 size-4 accent-[var(--color-brand)]" />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <Submit>{t({ ar: "اعرف مستواي", en: "See my level", fr: "Voir mon niveau" })}</Submit>
        </form>
      </Page>
    </>
  );
}
