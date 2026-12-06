import type { Metadata } from "next";
import { Blocks, Coffee, GraduationCap, Leaf, Rocket, Wrench, Zap, type LucideIcon } from "lucide-react";
import { ButtonLink, Page, PageHeader } from "@/components/ui";
import { learningModes, modeSteps } from "@/lib/content/pages";
import { localize, pick } from "@/lib/content/types";

const ICONS: Record<string, LucideIcon> = { Blocks, Coffee, GraduationCap, Leaf, Rocket, Wrench, Zap };

export async function generateMetadata({ params }: PageProps<"/[locale]/learning-modes">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "اختيار وضع التعلّم", en: "Choose your learning mode", fr: "Choisir son mode" }) };
}

// §4.3 — the four personalisation steps and the seven learning modes.
export default async function LearningModesPage({ params }: PageProps<"/[locale]/learning-modes">) {
  const { locale } = await params;
  const t = localize(locale);
  return (
    <>
      <PageHeader
        title={t({ ar: "اختر وضع التعلّم الذي يناسبك", en: "Choose the learning mode that fits you", fr: "Choisissez le mode qui vous convient" })}
        subtitle={t({ ar: "أربع خطوات قصيرة، والنتيجة خطة تعلّم شخصية قابلة للتعديل في أي وقت.", en: "Four short steps, and you get a personal learning plan you can change at any time.", fr: "Quatre étapes courtes pour un plan personnel modifiable à tout moment." })}
      />
      <Page>
        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "كيف نخصّص تجربتك", en: "How we personalise your experience", fr: "Comment nous personnalisons" })}</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {modeSteps.map((s, i) => (
              <li key={s.en} className="border-t-4 border-ink bg-panel p-5">
                <span className="font-display text-[34px] font-bold leading-none text-ink" dir="ltr">0{i + 1}</span>
                <p className="mt-3 text-[15px] font-semibold leading-snug text-ink">{t(s)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "الأوضاع المتاحة", en: "Available modes", fr: "Modes disponibles" })}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {learningModes.map((m) => {
              const Icon = ICONS[m.icon];
              return (
                <div key={m.slug} className="flex flex-col border border-rule bg-white p-5 transition hover:border-ink">
                  <span className="grid size-12 place-items-center bg-sun text-ink"><Icon className="size-6" aria-hidden /></span>
                  <h3 className="mt-4 font-display text-[19px] font-bold text-ink">{t(m.name)}</h3>
                  <p className="mt-1.5 flex-1 text-[14px] leading-relaxed text-muted">{t(m.body)}</p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="flex flex-col items-start gap-4 bg-ink p-7 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[24px] font-bold">{t({ ar: "جاهز؟ ابنِ خطتك الآن", en: "Ready? Build your plan now", fr: "Prêt ? Construisez votre plan" })}</h2>
            <p className="mt-1 text-[14px] text-white/70">{t({ ar: "مجاني ويستغرق أقل من 5 دقائق.", en: "Free, and takes under 5 minutes.", fr: "Gratuit, moins de 5 minutes." })}</p>
          </div>
          <ButtonLink href="/setup/profile" variant="secondary">{t({ ar: "ابدأ الإعداد", en: "Start setup", fr: "Commencer" })}</ButtonLink>
        </div>
      </Page>
    </>
  );
}
