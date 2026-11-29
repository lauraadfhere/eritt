import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ButtonLink, Callout, DataTable, Page, PageHeader } from "@/components/ui";
import { LearnNav } from "@/components/learn/LearnNav";
import { trackDetails, trackStructure } from "@/lib/content/learn";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tracks/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const track = trackDetails[slug];
  return { title: `${track ? pick(locale, track.name) : slug} · I love English` };
}

export default async function TrackPage({ params }: PageProps<"/[locale]/tracks/[slug]">) {
  const { locale, slug } = await params;
  const track = trackDetails[slug];
  if (!track) notFound();

  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={t({ ar: "المهن والحرف", en: "Professions and crafts" })}
        backHref="/professions"
        eyebrow={t({ ar: "مسار مهني", en: "Professional track" })}
        title={t(track.name)}
        subtitle={t(track.roles)}
      >
        <ButtonLink href="/ai-practice">{t({ ar: "جرّب المحادثة", en: "Try the conversation" })}</ButtonLink>
        <ButtonLink href="/professions" variant="secondary">
          {t({ ar: "باقي المسارات", en: "Other tracks" })}
        </ButtonLink>
      </PageHeader>

      <LearnNav />

      <Page>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold text-primary-dark">
                {t({ ar: "مصطلحات المهنة", en: "Key terms" })}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {t({
                  ar: "المصطلحات التي تتكرر في يوم العمل، بالعربية والإنجليزية.",
                  en: "The terms that come up in a working day, in Arabic and English.",
                })}
              </p>
              <div className="mt-4" dir="ltr">
                <DataTable
                  columns={[locale === "en" ? "English" : "الإنجليزية", locale === "en" ? "Arabic" : "العربية"]}
                  rows={track.terms.map((term) => [term.en, term.ar])}
                />
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-primary-dark">
                {t({ ar: "جمل شائعة", en: "Common sentences" })}
              </h2>
              <ul className="mt-3 space-y-2" dir="ltr">
                {track.sentences.map((sentence) => (
                  <li key={sentence} className="rounded-xl border border-line px-4 py-3 text-sm font-medium">
                    {sentence}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-primary-dark">
                {t({ ar: "محادثة عمل محاكاة", en: "A simulated work conversation" })}
              </h2>
              <div className="mt-3 space-y-3">
                {track.dialogue.map((line, index) => (
                  <div
                    key={`${line.line}-${index}`}
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      index % 2 === 0 ? "bg-panel" : "ms-auto bg-primary/10"
                    }`}
                  >
                    <p className="text-xs font-bold text-teal">{t(line.speaker)}</p>
                    <p className="mt-1" dir="ltr">{line.line}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-line p-5">
              <h2 className="text-sm font-bold text-primary-dark">
                {t({ ar: "كيف يُبنى المسار", en: "How the track is built" })}
              </h2>
              <ol className="mt-3 space-y-3 text-sm">
                {trackStructure.map((step, index) => (
                  <li key={step.en} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <span>{t(step)}</span>
                  </li>
                ))}
              </ol>
            </section>

            <Callout tone="info" title={t({ ar: "تدريب على النطق", en: "Speaking practice" })}>
              {t({
                ar: "المحادثة في هذه النسخة تجريبية بنصوص ثابتة، لكنها تدرّبك على ترتيب الجمل قبل ربط خدمة المحادثة.",
                en: "The conversation in this version is a fixed-text demo, but it trains you to order sentences before the live service is connected.",
              })}
            </Callout>

            <p className="text-xs leading-relaxed text-muted">
              {t({
                ar: "تريد مساراً لمهنة أخرى؟",
                en: "Need a track for another profession?",
              })}{" "}
              <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">
                {t({ ar: "اقترح مهنة", en: "Suggest one" })}
              </Link>
            </p>
          </aside>
        </div>
      </Page>
    </>
  );
}
