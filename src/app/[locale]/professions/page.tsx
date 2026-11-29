import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ButtonLink, Callout, Card, CardGrid, Page, PageHeader, Section } from "@/components/ui";
import { professions } from "@/lib/content/public";
import { pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/professions">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, professions.title)} · I love English` };
}

export default async function ProfessionsPage({
  params,
}: PageProps<"/[locale]/professions">) {
  const { locale } = await params;
  const tr = (value: Parameters<typeof pick>[1]) => pick(locale, value);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={tr({ ar: "مسارات عملية", en: "Practical tracks" })}
        title={tr(professions.title)}
        subtitle={tr(professions.subtitle)}
      />

      <Page>
        <Section title={tr({ ar: "المسارات المتاحة", en: "Available tracks" })}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {professions.tracks.map((track) => (
              <Card key={track.slug} className="flex flex-col">
                <h3 className="text-lg font-bold text-primary-dark">{tr(track.name)}</h3>
                <p className="mt-2 text-sm text-muted" dir="ltr">
                  “{track.sentence}”
                </p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {track.terms.map((term) => (
                    <li key={term} className="rounded-full bg-panel px-2.5 py-1 text-xs text-muted" dir="ltr">
                      {term}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/tracks/${track.slug}`}
                  className="mt-5 inline-flex text-sm font-bold text-primary hover:text-primary-dark"
                >
                  {tr({ ar: "افتح المسار ←", en: "Open the track →" })}
                </Link>
              </Card>
            ))}
          </div>
        </Section>

        <Section title={tr(professions.structureTitle)}>
          <CardGrid cols={3}>
            {professions.structure.map((step, index) => (
              <Card key={step.en}>
                <span className="text-xs font-bold uppercase tracking-widest text-teal">
                  {tr({ ar: `الخطوة ${index + 1}`, en: `Step ${index + 1}` })}
                </span>
                <p className="mt-2 text-sm leading-relaxed">{tr(step)}</p>
              </Card>
            ))}
          </CardGrid>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-primary-light p-6">
          <p className="max-w-xl text-sm leading-relaxed">
            {tr({
              ar: "مهنتك غير مذكورة؟ أخبرنا بها وسنفكر في إضافة مسار لها.",
              en: "Your profession is not listed? Tell us and we will consider adding a track for it.",
            })}
          </p>
          <ButtonLink href="/contact">{tr({ ar: "اقترح مهنة", en: "Suggest a profession" })}</ButtonLink>
        </div>

        <Callout tone="warn">
          {tr({
            ar: "المصطلحات والجمل أمثلة تعليمية وليست مرجعاً مهنياً أو قانونياً معتمداً.",
            en: "The terms and sentences are teaching examples, not an approved professional or legal reference.",
          })}
        </Callout>
      </Page>
    </>
  );
}
