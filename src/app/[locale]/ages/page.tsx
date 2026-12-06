import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Page, PageHeader } from "@/components/ui";
import { ageStages } from "@/lib/content/pages";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/ages">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "المسارات حسب العمر", en: "Paths by age", fr: "Parcours par âge" }) };
}

// §4.4 — one card per age stage, each linking to its own path page.
export default async function AgesPage({ params }: PageProps<"/[locale]/ages">) {
  const { locale } = await params;
  const t = localize(locale);
  return (
    <>
      <PageHeader
        title={t({ ar: "المسارات حسب المرحلة العمرية", en: "Paths by age stage", fr: "Parcours par tranche d'âge" })}
        subtitle={t({ ar: "دروس مبرمجة لكل مرحلة: من الحروف والأغاني للصغار إلى الإنجليزية المهنية للبالغين.", en: "Lessons built for every stage: from letters and songs for little ones to professional English for adults.", fr: "Des leçons pour chaque âge : des lettres et chansons aux échanges professionnels." })}
      />
      <Page>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ageStages.map((s, i) => (
            <Link
              key={s.slug}
              href={`/ages/${s.slug}`}
              className={`group flex flex-col p-6 transition hover:-translate-y-0.5 ${i === 2 ? "bg-ink text-white" : "border border-rule bg-white text-ink hover:border-ink"}`}
            >
              <span className={`w-fit px-3 py-1 font-display text-[15px] font-bold ${i === 2 ? "bg-sun text-ink" : "bg-sun-soft text-ink"}`} dir="ltr">
                {s.ages}
              </span>
              <h2 className="mt-4 font-display text-[24px] font-bold">{t(s.name)}</h2>
              <p className={`mt-2 flex-1 text-[15px] leading-relaxed ${i === 2 ? "text-white/70" : "text-muted"}`}>{t(s.tagline)}</p>
              <p className={`mt-5 flex items-center justify-between text-[13px] font-semibold ${i === 2 ? "text-white/70" : "text-muted"}`}>
                <span dir="ltr">{s.levels.join(" · ")}</span>
                <ArrowRight className={`size-5 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 ${i === 2 ? "text-sun" : "text-ink"}`} aria-hidden />
              </p>
            </Link>
          ))}
        </div>
      </Page>
    </>
  );
}
