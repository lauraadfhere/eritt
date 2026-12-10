import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Briefcase } from "lucide-react";
import { ButtonLink, Callout, Card, CardGrid, Page, Section } from "@/components/ui";
import { MarketingHero } from "@/components/shell/MarketingHero";
import { professions } from "@/lib/content/public";
import { pick } from "@/lib/content/types";

// Pastel track tones — same palette as the home unit scroller.
const tones = [
  "bg-[#eae4fa]",
  "bg-[#fff3d6]",
  "bg-[#ffe6d0]",
  "bg-[#dde9f7]",
  "bg-[#e3efdd]",
  "bg-[#f9e3ea]",
] as const;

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

  return (
    <>
      <MarketingHero
        title={tr(professions.title)}
        subtitle={tr(professions.subtitle)}
        chips={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-ink/10">
              <Briefcase className="size-4" aria-hidden />
              {tr({ ar: "مسارات عملية", en: "Practical tracks" })}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sun">
              {professions.tracks.length} {tr({ ar: "مهنة", en: "professions" })}
            </span>
          </>
        }
      />

      <Page>
        <Section title={tr({ ar: "المسارات المتاحة", en: "Available tracks" })}>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {professions.tracks.map((track, i) => (
              <div key={track.slug} className="flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className={`px-5 pb-4 pt-5 ${tones[i % tones.length]}`}>
                  <h3 className="font-display text-lg font-black tracking-tight text-ink">{tr(track.name)}</h3>
                  <p className="mt-1.5 text-sm font-medium leading-snug text-ink/60" dir="ltr">
                    “{track.sentence}”
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-5 pt-4">
                  <ul className="flex flex-wrap gap-1.5">
                    {track.terms.map((term) => (
                      <li key={term} className="rounded-full bg-panel px-2.5 py-1 text-xs text-muted" dir="ltr">
                        {term}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/tracks/${track.slug}`}
                    className="mt-auto inline-flex pt-5 text-sm font-bold text-link hover:underline"
                  >
                    {tr({ ar: "افتح المسار ←", en: "Open the track →" })}
                  </Link>
                </div>
              </div>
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
