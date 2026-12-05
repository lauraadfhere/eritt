import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Accessibility,
  Blocks,
  Briefcase,
  Check,
  Globe,
  GraduationCap,
  Plane,
  Rocket,
  Target,
  Wrench,
} from "lucide-react";
import { Callout, Field, Page, PageHeader, Select, Submit } from "@/components/ui";
import { SetupSteps } from "@/components/learn/SetupSteps";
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
    <div className="flex items-start gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-bold text-sun">{n}</span>
      <div>
        <h2 className="text-[15px] font-bold text-ink">{title}</h2>
        {hint && <p className="mt-1 text-[13px] leading-relaxed text-muted">{hint}</p>}
      </div>
    </div>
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
      <Page narrow>
        <div className="rounded-xl border border-line bg-white px-5 py-4">
          <SetupSteps current={0} />
        </div>
        {sp.error === "missing" && <Callout tone="warn">{t({ ar: "اختر المرحلة والهدف قبل المتابعة.", en: "Choose a stage and a goal to continue.", fr: "Choisissez une étape et un objectif." })}</Callout>}
        <form action={saveOnboardingProfile} className="space-y-9">
          <input type="hidden" name="locale" value={locale} />

          <section className="space-y-4">
            <StepHeading
              n={1}
              title={t({ ar: "اسمك أو لقبك", en: "Your name or nickname", fr: "Votre prénom ou pseudo" })}
            />
            <Field label={t({ ar: "الاسم", en: "Name", fr: "Nom" })} name="name" defaultValue={current.name ?? ""} autoComplete="given-name" maxLength={80} />
          </section>

          <section className="space-y-4">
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
                  className="group relative flex cursor-pointer gap-3.5 rounded-xl border border-line bg-white p-4 transition hover:border-ink/40 has-checked:border-ink has-checked:bg-sun-soft has-checked:ring-1 has-checked:ring-ink has-focus-visible:outline-2 has-focus-visible:outline-link"
                >
                  <input type="radio" name="age" value={stage.slug} defaultChecked={current.age === stage.slug} required className="sr-only" />
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-panel text-ink transition group-hover:bg-sun group-has-checked:bg-sun">
                    {AGE_ICONS[stage.slug]}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-bold text-ink">
                      {t(stage.name)} <span className="font-semibold text-muted">· {stage.ages}</span>
                    </span>
                    <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{t(stage.body)}</span>
                  </span>
                  <span className="absolute end-3 top-3 grid size-5 place-items-center rounded-full bg-ink text-sun opacity-0 transition group-has-checked:opacity-100">
                    <Check className="size-3" aria-hidden />
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <StepHeading
              n={3}
              title={t({ ar: "لماذا تتعلّم الإنجليزية؟", en: "Why are you learning English?", fr: "Pourquoi apprenez-vous l'anglais ?" })}
            />
            <div className="flex flex-wrap gap-2">
              {GOALS.map((goal) => (
                <label
                  key={goal.slug}
                  className="group flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[14px] font-semibold text-ink transition hover:border-ink/50 has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-link"
                >
                  <input type="radio" name="goal" value={goal.slug} defaultChecked={current.goal === goal.slug} required className="sr-only" />
                  <span className="text-muted transition group-has-checked:text-sun">{GOAL_ICONS[goal.slug]}</span>
                  {t(goal.name)}
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-4">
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

          <Submit>{t({ ar: "تابع إلى تحديد المستوى", en: "Continue to placement", fr: "Continuer vers le test" })}</Submit>
        </form>
      </Page>
    </>
  );
}
