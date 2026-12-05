import type { Metadata } from "next";
import { Callout, Page, PageHeader, Select, Submit } from "@/components/ui";
import { SetupSteps } from "@/components/learn/SetupSteps";
import { MODES } from "@/lib/learn/taxonomy";
import { saveMode } from "@/lib/actions/learn";
import { readGuestProfile } from "@/lib/learner/profile";
import { getSession } from "@/lib/session";
import { localize } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/setup/mode">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "طريقة التعلّم", en: "Learning mode", fr: "Mode d'apprentissage" }) };
}

export default async function ModePage({ params, searchParams }: PageProps<"/[locale]/setup/mode">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const current = session?.active.mode ?? (await readGuestProfile()).mode;

  return (
    <>
      <PageHeader
        title={t({ ar: "كيف تريد أن تتعلّم؟", en: "How do you want to learn?", fr: "Comment voulez-vous apprendre ?" })}
        subtitle={t({ ar: "تغيّر الطريقة طول الدروس وإيقاعها والتذكيرات. يمكنك تغييرها في أي وقت من ملفك.", en: "The mode changes lesson length, pace and reminders. You can change it any time in your profile.", fr: "Le mode change la durée, le rythme et les rappels. Modifiable à tout moment." })}
        backHref="/setup/result"
        backLabel={t({ ar: "النتيجة", en: "Result", fr: "Résultat" })}
      />
      <Page narrow>
        <SetupSteps current={3} />
        {sp.error === "missing" && <Callout tone="warn">{t({ ar: "اختر طريقة للمتابعة.", en: "Choose a mode to continue.", fr: "Choisissez un mode." })}</Callout>}
        <form action={saveMode} className="space-y-6">
          <input type="hidden" name="locale" value={locale} />
          <fieldset className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
            <legend className="sr-only">{t({ ar: "طريقة التعلّم", en: "Learning mode", fr: "Mode" })}</legend>
            {MODES.map((m) => (
              <label key={m.slug} className="flex cursor-pointer gap-3 bg-white p-4 hover:bg-panel has-checked:bg-brand-soft">
                <input type="radio" name="mode" value={m.slug} defaultChecked={current === m.slug} required className="mt-1 size-4 accent-[var(--color-brand)]" />
                <span>
                  <span className="block text-[15px] font-semibold">{t(m.name)}</span>
                  <span className="mt-1 block text-[13px] text-muted">{t(m.body)}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <div className="max-w-xs">
            <Select
              label={t({ ar: "هدفك اليومي", en: "Daily goal", fr: "Objectif quotidien" })}
              name="minutes"
              defaultValue="10"
              options={[5, 10, 15, 20, 30, 45].map((m) => ({ value: String(m), label: t({ ar: `${m} دقيقة`, en: `${m} minutes`, fr: `${m} minutes` }) }))}
            />
          </div>
          <Submit>
            {session ? t({ ar: "احفظ وافتح لوحتي", en: "Save and open my dashboard", fr: "Enregistrer et ouvrir mon tableau de bord" }) : t({ ar: "احفظ وأنشئ حسابي", en: "Save and create my account", fr: "Enregistrer et créer mon compte" })}
          </Submit>
        </form>
      </Page>
    </>
  );
}
