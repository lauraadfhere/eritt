import type { Metadata } from "next";
import { Callout, Page, PageHeader } from "@/components/ui";
import { modes } from "@/lib/content/learn";
import { readProfile } from "@/lib/learner/profile";
import { saveModeAction } from "@/lib/learner/actions";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/setup/mode">): Promise<Metadata> {
  const { locale } = await params;
  const t = localize(locale);
  return { title: `${t({ ar: "طريقة التعلم", en: "Learning mode" })} · I love English` };
}

export default async function ModePage({
  params,
  searchParams,
}: PageProps<"/[locale]/setup/mode">) {
  const { locale } = await params;
  const query = await searchParams;
  const t = localize(locale);
  const profile = await readProfile();
  const current = profile.mode;

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "نتيجة تحديد المستوى", en: "Placement result" })}
        backHref="/setup/result"
        eyebrow={t({ ar: "الخطوة ٣ من ٣", en: "Step 3 of 3" })}
        title={t({ ar: "كيف تحب أن تتعلم؟", en: "How do you like to learn?" })}
        subtitle={t({
          ar: "اختر الطريقة التي تناسب وقتك. يمكنك تغييرها في أي وقت من الإعدادات، دون أن تفقد تقدّمك.",
          en: "Pick the approach that fits your time. You can change it any time in settings without losing progress.",
        })}
      />

      <Page>
        {query.error === "missing" && (
          <Callout tone="warn">
            {t({ ar: "اختر طريقة واحدة قبل المتابعة.", en: "Choose one mode before continuing." })}
          </Callout>
        )}

        {current && (
          <Callout tone="info">
            {t({ ar: "طريقتك الحالية:", en: "Your current mode:" })}{" "}
            <strong>{t(modes.find((mode) => mode.slug === current)?.name ?? modes[0].name)}</strong>
          </Callout>
        )}

        <form action={saveModeAction} className="space-y-6">
          <input type="hidden" name="locale" value={locale} />

          <div className="grid gap-4 sm:grid-cols-2">
            {modes.map((mode) => (
              <label
                key={mode.slug}
                className="flex cursor-pointer flex-col rounded-2xl border border-line bg-white p-5 transition hover:border-primary/50 has-checked:border-primary has-checked:ring-2 has-checked:ring-primary/20"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-base font-bold text-primary-dark">{t(mode.name)}</span>
                  <input
                    type="radio"
                    name="mode"
                    value={mode.slug}
                    defaultChecked={(current ?? "regular") === mode.slug}
                    required
                    className="accent-primary"
                  />
                </span>
                <span className="mt-2 text-sm leading-relaxed text-muted">{t(mode.body)}</span>
                <span className="mt-4 inline-flex w-fit rounded-full bg-panel px-2.5 py-1 text-xs font-semibold text-teal">
                  {t(mode.minutes)}
                </span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-primary px-7 py-3 text-sm font-bold text-white transition hover:bg-primary-dark"
            >
              {t({ ar: "ابدأ التعلم", en: "Start learning" })}
            </button>
            <span className="text-xs text-muted">
              {t({ ar: "ستنتقل إلى لوحة المتعلم.", en: "You will go to the learner dashboard." })}
            </span>
          </div>
        </form>
      </Page>
    </>
  );
}
