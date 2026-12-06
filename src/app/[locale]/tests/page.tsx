import type { Metadata } from "next";
import { ArrowRight, Clock } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Page, PageHeader } from "@/components/ui";
import { exams } from "@/lib/content/pages";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/tests">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "التمارين والاختبارات", en: "Exercises and tests", fr: "Exercices et tests" }) };
}

// §4.8 — placement, after-lesson quizzes, unit/level tests and exam simulations.
export default async function TestsPage({ params }: PageProps<"/[locale]/tests">) {
  const { locale } = await params;
  const t = localize(locale);
  const live = exams.filter((e) => e.status === "live");
  const soon = exams.filter((e) => e.status === "soon");

  return (
    <>
      <PageHeader
        title={t({ ar: "التمارين والاختبارات", en: "Exercises and tests", fr: "Exercices et tests" })}
        subtitle={t({ ar: "نتائج فورية مع تصحيح وشرح الأخطاء — من تحديد المستوى إلى محاكاة الامتحانات.", en: "Instant results with corrections and explanations — from placement to exam simulations.", fr: "Résultats immédiats avec corrections — du positionnement aux examens blancs." })}
      />
      <Page>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((e, i) => (
            <Link
              key={e.slug}
              href={e.href!}
              className={`group flex flex-col p-6 transition hover:-translate-y-0.5 ${i === 0 ? "bg-sun text-ink" : "border border-rule bg-white text-ink hover:border-ink"}`}
            >
              <h2 className="font-display text-[21px] font-bold">{t(e.name)}</h2>
              <p className={`mt-2 flex-1 text-[15px] leading-relaxed ${i === 0 ? "text-ink/75" : "text-muted"}`}>{t(e.body)}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-[14px] font-bold underline underline-offset-4 group-hover:no-underline">
                {t({ ar: "ابدأ", en: "Start", fr: "Commencer" })}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
              </span>
            </Link>
          ))}
        </div>

        <section>
          <h2 className="font-display text-[22px] font-bold text-ink">{t({ ar: "قريبًا", en: "Coming soon", fr: "Bientôt" })}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {soon.map((e) => (
              <div key={e.slug} className="flex items-start gap-4 border border-dashed border-ink/30 bg-panel p-5">
                <Clock className="mt-1 size-5 shrink-0 text-muted" aria-hidden />
                <div>
                  <h3 className="font-display text-[18px] font-bold text-ink">{t(e.name)}</h3>
                  <p className="mt-1 text-[14px] text-muted">{t(e.body)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Page>
    </>
  );
}
