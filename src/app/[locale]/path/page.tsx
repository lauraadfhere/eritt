import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, ButtonLink, Page, Panel } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { getSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { indexById, lessonById, pathFor, paths } from "@/lib/library";
import { progressFor, progressMap } from "@/lib/learn/data";
import { safe } from "@/lib/db";

export async function generateMetadata({ params }: PageProps<"/[locale]/path">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "مسارات التعلّم", en: "Learning paths", fr: "Parcours" }) };
}

export default async function PathPage({ params }: PageProps<"/[locale]/path">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await getSession();
  const done = progressMap(session ? await safe(() => progressFor(session.active.$id), []) : []);
  const mine = session ? pathFor(session.active) : null;

  return (
    <>
      <HeroBanner
        title={t({ ar: "مسارات التعلّم", en: "Learning paths", fr: "Parcours d'apprentissage" })}
        description={t({
          ar: "ستة مسارات مرتّبة من البداية إلى مشروع ختامي. أنهِ كل دروس المسار المتاحة لتحصل على شهادة إتمام برمز تحقق.",
          en: "Six ordered paths from the first hello to a capstone. Finish every available lesson in a path to earn a completion certificate with a verification code.",
          fr: "Six parcours ordonnés, du premier bonjour au projet final. Terminez un parcours pour obtenir un certificat vérifiable.",
        })}
      >
        {!session && <ButtonLink href="/setup/profile">{t({ ar: "اعرف مسارك المناسب", en: "Find your path", fr: "Trouver mon parcours" })}</ButtonLink>}
      </HeroBanner>
      <LearnShell active="/path">
      <Page>
        <div className="grid gap-6 lg:grid-cols-2">
          {paths.map((p) => {
            const available = p.lessons.filter((id) => lessonById(id));
            const completed = available.filter((id) => done.get(id)?.status === "completed").length;
            return (
              <div key={p.id} id={p.id} className="scroll-mt-36">
                <Panel
                  title={<span lang="en">{p.name}</span>}
                  aside={
                    <span className="flex gap-1.5">
                      {mine?.id === p.id && <Badge tone="brand">{t({ ar: "مسارك", en: "Your path", fr: "Votre parcours" })}</Badge>}
                      {session && <Badge>{`${completed}/${available.length}`}</Badge>}
                    </span>
                  }
                >
                  <p className="text-[14px] text-muted" lang="en">
                    {p.audience}
                  </p>
                  <ol className="mt-4 divide-y divide-rule border-y border-rule bg-white">
                    {p.lessons.map((id) => {
                      const l = lessonById(id);
                      const entry = indexById(id);
                      const st = done.get(id)?.status;
                      return (
                        <li key={id} className="flex items-center gap-3 px-3 py-2.5 text-[14px]">
                          <span className="w-9 shrink-0 text-[12px] font-semibold text-muted">{id}</span>
                          {l ? (
                            <Link href={`/lessons/${l.slug}`} className="flex-1 text-link hover:underline" lang="en">
                              {l.title}
                            </Link>
                          ) : (
                            <span className="flex-1 text-muted" lang="en">
                              {entry?.title}
                            </span>
                          )}
                          <Badge tone="info">{entry?.cefr ?? ""}</Badge>
                          {!l && <Badge tone="warn">{t({ ar: "قريباً", en: "Soon", fr: "Bientôt" })}</Badge>}
                          {st === "completed" && <Badge tone="brand">{t({ ar: "مكتمل", en: "Done", fr: "Fait" })}</Badge>}
                        </li>
                      );
                    })}
                  </ol>
                </Panel>
              </div>
            );
          })}
        </div>
      </Page>
      </LearnShell>
    </>
  );
}
