import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Accessibility,
  Blocks,
  Briefcase,
  Check,
  Globe,
  GraduationCap,
  MapPin,
  MoveRight,
  Plane,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react";
import { Callout, Field, Page, PageHeader, Select } from "@/components/ui";
import { SetupSteps } from "@/components/learn/SetupSteps";
import { SetupProfileSummary } from "@/components/learn/SetupProfileSummary";
import { Link } from "@/i18n/navigation";
import { AGE_STAGES, GOALS, WILAYAS } from "@/lib/learn/taxonomy";
import { readGuestProfile } from "@/lib/learner/profile";
import { saveOnboardingProfile } from "@/lib/actions/learn";
import { getSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import type { AgeStage, Goal } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/setup/profile">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "أخبرنا عنك", en: "Tell us about you", fr: "Parlez-nous de vous" }) };
}

const AGE_ICONS: Record<AgeStage, ReactNode> = {
  little: <Blocks className="size-5" aria-hidden />,
  explorer: <Rocket className="size-5" aria-hidden />,
  teen: <GraduationCap className="size-5" aria-hidden />,
  adult: <Briefcase className="size-5" aria-hidden />,
  senior: <Accessibility className="size-5" aria-hidden />,
};

const GOAL_ICONS: Record<Goal, ReactNode> = {
  school: <GraduationCap className="size-4" aria-hidden />,
  exam: <Target className="size-4" aria-hidden />,
  job: <Briefcase className="size-4" aria-hidden />,
  trade: <Wrench className="size-4" aria-hidden />,
  travel: <Plane className="size-4" aria-hidden />,
  general: <Globe className="size-4" aria-hidden />,
};

function StepHeading({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink font-sans text-[14px] font-bold text-sun shadow-[0_6px_14px_-6px_rgba(20,20,20,0.5)]">{n}</span>
      <div className="min-w-0 pt-0.5">
        <h2 className="font-sans text-[16px] font-bold text-ink">{title}</h2>
        {hint && <p className="mt-1 max-w-[60ch] text-[13px] leading-relaxed text-muted">{hint}</p>}
      </div>
    </div>
  );
}

function WhyItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-[13px] leading-relaxed text-muted">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-sun-soft text-ink">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

export default async function ProfileSetupPage({ params, searchParams }: PageProps<"/[locale]/setup/profile">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const guest = await readGuestProfile();
  const current = session
    ? { name: session.active.name, age: session.active.ageStage, goal: session.active.goal, profession: session.active.profession, wilaya: session.active.wilaya }
    : { name: guest.name, age: guest.age, goal: guest.goal, profession: guest.profession, wilaya: undefined };

  return (
    <>
      <PageHeader
        title={t({ ar: "أخبرنا عنك", en: "Tell us about you", fr: "Parlez-nous de vous" })}
        subtitle={t({
          ar: "دقيقتان فقط. نختار بها المرحلة المناسبة وأمثلة من حياتك اليومية، ويمكنك البدء قبل إنشاء حساب.",
          en: "Two minutes. We use it to pick the right stage and examples from your daily life, and you can start before creating an account.",
          fr: "Deux minutes pour choisir le bon niveau et des exemples de votre quotidien, avant même de créer un compte.",
        })}
      />
      <Page>
        <div className="lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-6 space-y-5">
              <SetupProfileSummary
                ageNames={Object.fromEntries(AGE_STAGES.map((s) => [s.slug, `${t(s.name)} · ${s.ages}`]))}
                goalNames={Object.fromEntries(GOALS.map((g) => [g.slug, t(g.name)]))}
                labels={{
                  title: t({ ar: "ملفك", en: "Your profile", fr: "Votre profil" }),
                  stage: t({ ar: "المرحلة", en: "Age stage", fr: "Âge" }),
                  goal: t({ ar: "الهدف", en: "Goal", fr: "Objectif" }),
                  profession: t({ ar: "المهنة", en: "Profession", fr: "Métier" }),
                  wilaya: t({ ar: "الولاية", en: "Wilaya", fr: "Wilaya" }),
                  notSet: t({ ar: "لم يُحدَّد", en: "Not set yet", fr: "Non défini" }),
                  required: t({ ar: "الحقول المطلوبة", en: "Required picks", fr: "Choix requis" }),
                  ready: t({ ar: "جاهز", en: "Ready", fr: "Prêt" }),
                }}
              />
              <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_1px_2px_rgba(20,20,20,0.05),0_16px_32px_-20px_rgba(20,20,20,0.3)]">
                <h3 className="font-sans text-[14px] font-bold text-ink">
                  {t({ ar: "لماذا نسأل؟", en: "Why we ask", fr: "Pourquoi ces questions" })}
                </h3>
                <ul className="mt-3.5 space-y-3.5">
                  <WhyItem icon={<Target className="size-4" aria-hidden />}>
                    {t({ ar: "نطابق الدروس والأمثلة مع مرحلتك العمرية.", en: "Lessons and examples matched to your age stage.", fr: "Leçons et exemples adaptés à votre âge." })}
                  </WhyItem>
                  <WhyItem icon={<MapPin className="size-4" aria-hidden />}>
                    {t({ ar: "أمثلة من ولايتك وحرفتك داخل الدروس.", en: "Examples from your wilaya and trade inside lessons.", fr: "Des exemples de votre wilaya et métier dans les leçons." })}
                  </WhyItem>
                  <WhyItem icon={<ShieldCheck className="size-4" aria-hidden />}>
                    {t({ ar: "يبقى خاصاً — يمكنك التعلّم كضيف دون حساب.", en: "Stays private — you can learn as a guest, no account needed.", fr: "Reste privé — apprenez en invité, sans compte." })}
                  </WhyItem>
                  <WhyItem icon={<Sparkles className="size-4" aria-hidden />}>
                    {t({ ar: "يمكنك تعديل كل شيء لاحقاً من لوحتك.", en: "You can change everything later from your dashboard.", fr: "Tout est modifiable plus tard depuis votre tableau de bord." })}
                  </WhyItem>
                </ul>
              </div>
            </div>
          </aside>

          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_1px_2px_rgba(20,20,20,0.06),0_24px_48px_-24px_rgba(20,20,20,0.3)]">
            <div className="border-b border-line bg-panel/50 px-5 py-5 sm:px-8">
              <SetupSteps current={0} />
            </div>
            {sp.error === "missing" && (
              <div className="px-5 pt-5 sm:px-8">
                <Callout tone="warn">{t({ ar: "اختر المرحلة والهدف قبل المتابعة.", en: "Choose a stage and a goal to continue.", fr: "Choisissez une étape et un objectif." })}</Callout>
              </div>
            )}
            <form id="setup-profile-form" action={saveOnboardingProfile}>
              <input type="hidden" name="locale" value={locale} />

              <div className="divide-y divide-line/80">
                <section className="space-y-5 px-5 py-7 sm:px-8">
                  <StepHeading
                    n={1}
                    title={t({ ar: "اسمك أو لقبك", en: "Your name or nickname", fr: "Votre prénom ou pseudo" })}
                  />
                  <Field label={t({ ar: "الاسم", en: "Name", fr: "Nom" })} name="name" defaultValue={current.name ?? ""} autoComplete="given-name" maxLength={80} />
                </section>

                <section className="space-y-5 px-5 py-7 sm:px-8">
                  <StepHeading
                    n={2}
                    title={t({ ar: "المرحلة العمرية", en: "Age stage", fr: "Tranche d'âge" })}
                    hint={t({
                      ar: "للأطفال دون ١٢ سنة: يُنشئ الولي حساب الطفل من لوحة الولي بعد الموافقة.",
                      en: "Children under 12: a parent creates the child's profile from the parent dashboard, with consent.",
                      fr: "Enfants de moins de 12 ans : un parent crée le profil depuis l'espace parent, avec consentement.",
                    })}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    {AGE_STAGES.map((stage) => (
                      <label
                        key={stage.slug}
                        className="group relative flex cursor-pointer gap-4 rounded-2xl border-2 border-line bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-ink/50 hover:shadow-[0_12px_24px_-14px_rgba(20,20,20,0.4)] has-checked:border-ink has-checked:bg-sun-soft has-checked:shadow-[0_12px_24px_-14px_rgba(20,20,20,0.35)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
                      >
                        <input type="radio" name="age" value={stage.slug} defaultChecked={current.age === stage.slug} required className="sr-only" />
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun-soft text-ink transition group-hover:bg-sun group-has-checked:bg-ink group-has-checked:text-sun">
                          {AGE_ICONS[stage.slug]}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14px] font-bold text-ink">
                            {t(stage.name)} <span className="font-semibold text-muted">· {stage.ages}</span>
                          </span>
                          <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{t(stage.body)}</span>
                        </span>
                        <span className="absolute end-3 top-3 grid size-6 scale-75 place-items-center rounded-full bg-ink text-sun opacity-0 transition duration-200 group-has-checked:scale-100 group-has-checked:opacity-100">
                          <Check className="size-3.5" aria-hidden />
                        </span>
                      </label>
                    ))}
                  </div>
                </section>

                <section className="space-y-5 px-5 py-7 sm:px-8">
                  <StepHeading
                    n={3}
                    title={t({ ar: "لماذا تتعلّم الإنجليزية؟", en: "Why are you learning English?", fr: "Pourquoi apprenez-vous l'anglais ?" })}
                  />
                  <div className="flex flex-wrap gap-2.5">
                    {GOALS.map((goal) => (
                      <label
                        key={goal.slug}
                        className="group flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-line bg-white px-4 py-2.5 text-[14px] font-semibold text-ink transition duration-200 hover:-translate-y-0.5 hover:border-ink/60 hover:shadow-[0_8px_18px_-10px_rgba(20,20,20,0.4)] has-checked:border-ink has-checked:bg-ink has-checked:text-sun has-checked:shadow-[0_10px_20px_-10px_rgba(20,20,20,0.5)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
                      >
                        <input type="radio" name="goal" value={goal.slug} defaultChecked={current.goal === goal.slug} required className="sr-only" />
                        <span className="text-muted transition group-has-checked:text-sun">{GOAL_ICONS[goal.slug]}</span>
                        {t(goal.name)}
                      </label>
                    ))}
                  </div>
                </section>

                <section className="space-y-5 px-5 py-7 sm:px-8">
                  <StepHeading
                    n={4}
                    title={t({ ar: "تفاصيل إضافية", en: "A few details", fr: "Quelques détails" })}
                    hint={t({ ar: "اختياري — نستخدمها لمثال من منطقتك ومهنتك.", en: "Optional — we use it for examples from your region and trade.", fr: "Facultatif — pour des exemples de votre région et métier." })}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label={t({ ar: "مهنتك أو حرفتك", en: "Your job or trade", fr: "Votre métier" })}
                      name="profession"
                      defaultValue={current.profession ?? ""}
                      placeholder={t({ ar: "ميكانيكي، ممرضة، مطوّر…", en: "Mechanic, nurse, developer…", fr: "Mécanicien, infirmière…" })}
                    />
                    <Select
                      label={t({ ar: "الولاية", en: "Wilaya", fr: "Wilaya" })}
                      name="wilaya"
                      defaultValue={current.wilaya ?? ""}
                      options={[{ value: "", label: "—" }, ...WILAYAS.map((w) => ({ value: w, label: w }))]}
                    />
                  </div>
                </section>
              </div>

              <div className="flex flex-col gap-4 border-t border-line bg-panel/50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <p className="text-[13px] leading-relaxed text-muted">
                  {t({
                    ar: "المرحلة والهدف مطلوبان فقط — الباقي اختياري ويمكن تعديله لاحقاً.",
                    en: "Only stage and goal are required — the rest is optional and editable later.",
                    fr: "Seuls l'âge et l'objectif sont requis — le reste est modifiable plus tard.",
                  })}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href="/setup/placement"
                    className="text-[14px] font-semibold text-muted underline underline-offset-4 transition hover:text-ink"
                  >
                    {t({ ar: "تخطَّ الآن", en: "Skip for now", fr: "Passer" })}
                  </Link>
                  <button
                    type="submit"
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-ink px-8 font-sans text-[15px] font-bold text-sun shadow-[0_12px_28px_-10px_rgba(20,20,20,0.55)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#2a2a2a] hover:shadow-[0_16px_32px_-10px_rgba(20,20,20,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                  >
                    {t({ ar: "تابع إلى تحديد المستوى", en: "Continue to placement", fr: "Continuer vers le test" })}
                    <MoveRight className="size-5 rtl:-scale-x-100" aria-hidden />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </Page>
    </>
  );
}
