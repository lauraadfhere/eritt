import type { Metadata } from "next";
import { ArrowRight, Baby, BarChart3, Briefcase, Route } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Page, PageHeader } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { paths } from "@/lib/library";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/tracks">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "المسارات التعليمية", en: "Learning tracks", fr: "Parcours d'apprentissage" }) };
}

// Sitemap node "المسارات التعليمية": entry point to paths by age, by
// profession and by level, plus the curated learning paths.
export default async function TracksPage({ params }: PageProps<"/[locale]/tracks">) {
  const { locale } = await params;
  const t = localize(locale);
  const hubs = [
    { href: "/ages", Icon: Baby, title: t({ ar: "حسب المرحلة العمرية", en: "By age stage", fr: "Par âge" }), body: t({ ar: "من 5 سنوات إلى البالغين.", en: "From age 5 to adults.", fr: "De 5 ans aux adultes." }) },
    { href: "/professions", Icon: Briefcase, title: t({ ar: "حسب المهنة", en: "By profession", fr: "Par métier" }), body: t({ ar: "إنجليزية خاصة بكل مهنة وحرفة.", en: "English for each job and trade.", fr: "L'anglais de chaque métier." }) },
    { href: "/levels", Icon: BarChart3, title: t({ ar: "حسب المستوى", en: "By level", fr: "Par niveau" }), body: t({ ar: "CEFR من A1 إلى C1.", en: "CEFR from A1 to C1.", fr: "CECRL de A1 à C1." }) },
  ];

  return (
    <LearnShell>
      <PageHeader
        title={t({ ar: "المسارات التعليمية", en: "Learning tracks", fr: "Parcours d'apprentissage" })}
        subtitle={t({ ar: "اختر طريقك: حسب عمرك، مهنتك، أو مستواك.", en: "Choose your way in: by age, by profession, or by level.", fr: "Choisissez : par âge, par métier ou par niveau." })}
      />
      <Page>
        <div className="grid gap-5 md:grid-cols-3">
          {hubs.map(({ href, Icon, title, body }) => (
            <Link key={href} href={href} className="group flex flex-col bg-sun p-7 text-ink transition hover:-translate-y-0.5">
              <Icon className="size-8" aria-hidden />
              <h2 className="mt-4 font-display text-[24px] font-bold">{title}</h2>
              <p className="mt-1.5 flex-1 text-[15px] text-ink/75">{body}</p>
              <ArrowRight className="mt-5 size-5 transition group-hover:translate-x-1 rtl:rotate-180" aria-hidden />
            </Link>
          ))}
        </div>

        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "مسارات جاهزة", en: "Curated paths", fr: "Parcours prêts" })}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paths.map((p) => (
              <Link key={p.id} href="/path" className="flex items-start gap-4 border border-rule bg-white p-5 transition hover:border-ink">
                <Route className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
                <div>
                  <h3 className="font-display text-[18px] font-bold text-ink" lang="en">{p.name}</h3>
                  <p className="mt-1 text-[13px] text-muted" lang="en">{p.audience} · {p.lessons.length} {t({ ar: "دروس", en: "lessons", fr: "leçons" })}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Page>
    </LearnShell>
  );
}
