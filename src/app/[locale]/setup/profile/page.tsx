import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader } from "@/components/ui";
import { ageStages, goals, trackDetails } from "@/lib/content/learn";
import { readProfile } from "@/lib/learner/profile";
import { saveProfileAction } from "@/lib/learner/actions";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/setup/profile">): Promise<Metadata> {
  const { locale } = await params;
  const t = localize(locale);
  return { title: `${t({ ar: "إعداد الملف", en: "Profile setup" })} · I love English` };
}

const steps = ["profile", "placement", "mode"] as const;

export default async function ProfileSetupPage({
  params,
  searchParams,
}: PageProps<"/[locale]/setup/profile">) {
  const { locale } = await params;
  const query = await searchParams;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });
  const profile = await readProfile();
  const missing = query.error === "missing";

  const field =
    "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "الخطوة ١ من ٣", en: "Step 1 of 3" })}
        title={t({ ar: "أخبرنا عنك", en: "Tell us about you" })}
        subtitle={t({
          ar: "نستخدم هذه المعلومات لاختيار المرحلة المناسبة وأمثلة قريبة من حياتك اليومية. يمكنك تغييرها لاحقاً من الإعدادات.",
          en: "We use this to choose the right stage and examples close to your daily life. You can change it later in settings.",
        })}
      />

      <Page>
        <ol className="mb-8 flex flex-wrap gap-2 text-xs font-semibold">
          {steps.map((step, index) => (
            <li
              key={step}
              className={`rounded-full px-3 py-1.5 ${
                index === 0 ? "bg-primary text-white" : "border border-line text-muted"
              }`}
            >
              {index + 1}.{" "}
              {step === "profile"
                ? t({ ar: "الملف", en: "Profile" })
                : step === "placement"
                  ? t({ ar: "تحديد المستوى", en: "Placement" })
                  : t({ ar: "طريقة التعلم", en: "Mode" })}
            </li>
          ))}
        </ol>

        {missing && (
          <Callout tone="warn">{t({ ar: "اختر المرحلة والهدف قبل المتابعة.", en: "Choose a stage and a goal before continuing." })}</Callout>
        )}

        <form action={saveProfileAction} className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <input type="hidden" name="locale" value={locale} />

          <div className="space-y-7">
            <label className="block text-sm font-semibold text-primary-dark">
              {t({ ar: "الاسم (اختياري)", en: "Name (optional)" })}
              <input
                name="name"
                type="text"
                defaultValue={profile.name ?? ""}
                autoComplete="given-name"
                className={field}
              />
            </label>

            <fieldset>
              <legend className="text-sm font-bold text-primary-dark">
                {t({ ar: "المرحلة العمرية", en: "Age stage" })}
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {ageStages.map((stage) => (
                  <label
                    key={stage.slug}
                    className="flex cursor-pointer gap-3 rounded-xl border border-line p-4 text-sm hover:border-primary/50 has-checked:border-primary has-checked:bg-primary/5"
                  >
                    <input
                      type="radio"
                      name="age"
                      value={stage.slug}
                      defaultChecked={profile.age === stage.slug}
                      required
                      className="mt-1 accent-primary"
                    />
                    <span>
                      <span className="block font-bold">{t(stage.name)}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted">{t(stage.body)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-bold text-primary-dark">
                {t({ ar: "هدفك من الإنجليزية", en: "Your goal for English" })}
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {goals.map((goal) => (
                  <label
                    key={goal.slug}
                    className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm has-checked:border-primary has-checked:bg-primary has-checked:text-white"
                  >
                    <input
                      type="radio"
                      name="goal"
                      value={goal.slug}
                      defaultChecked={profile.goal === goal.slug}
                      required
                      className="sr-only"
                    />
                    {t(goal.name)}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block text-sm font-semibold text-primary-dark">
              {t({ ar: "المهنة أو الحرفة", en: "Profession or craft" })}
              <select name="profession" defaultValue={profile.profession ?? ""} className={field}>
                <option value="">{t({ ar: "بدون تحديد", en: "Not specified" })}</option>
                {Object.values(trackDetails).map((track) => (
                  <option key={track.slug} value={track.slug}>
                    {t(track.name)}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className="rounded-full bg-primary px-7 py-3 text-sm font-bold text-white transition hover:bg-primary-dark"
            >
              {t({ ar: "متابعة إلى تحديد المستوى", en: "Continue to placement" })}
            </button>
          </div>

          <aside className="space-y-4">
            <Callout tone="info" title={t({ ar: "لماذا نسأل؟", en: "Why we ask" })}>
              {t({
                ar: "المرحلة تحدّد شكل الدرس وطوله، والهدف يحدّد الأمثلة، والمهنة تفتح المسار المهني المناسب.",
                en: "The stage decides how a lesson looks and how long it is, the goal decides the examples, and the profession unlocks the matching track.",
              })}
            </Callout>
            {profile.age === "child" && (
              <Callout tone="warn" title={t({ ar: "حساب طفل", en: "A child's account" })}>
                {t({
                  ar: "يجب أن يمنح ولي الأمر موافقته قبل بدء الدروس.",
                  en: "A guardian must give consent before lessons start.",
                })}
                <div className="mt-3">
                  <ButtonLink href="/parental-consent" variant="secondary">
                    {t({ ar: "صفحة الموافقة", en: "Consent page" })}
                  </ButtonLink>
                </div>
              </Callout>
            )}
            <p className="text-xs leading-relaxed text-muted">
              {t({
                ar: "حتى الآن تُحفظ هذه الاختيارات في ملف تعريف مؤقت على جهازك، لا في قاعدة بيانات.",
                en: "For now these choices are saved in a temporary profile on your device, not in a database.",
              })}
            </p>
          </aside>
        </form>
      </Page>
    </>
  );
}
