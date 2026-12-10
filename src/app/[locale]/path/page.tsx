import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Award, ChevronRight, MapPinned, Sparkles } from "lucide-react";
import { Badge, Page } from "@/components/ui";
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

// Same paper-plane doodle style as the home hero — practice that travels.
function PlaneArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 260 110"
      className="mx-auto h-12 w-auto text-ink sm:h-14"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M30 78 C66 92 118 88 148 62" strokeDasharray="1 11" />
      <path d="M148 62 C160 48 152 34 138 38" strokeDasharray="1 11" />
      <path d="M120 28 L214 10 L172 58 Z" fill="#ffffff" />
      <path d="M120 28 L172 58 M214 10 L152 38" />
      <path d="M152 38 L166 76" />
      <path d="M52 30 L96 16 L76 46 Z" fill="#ffffff" />
      <path d="M52 30 L76 46" />
    </svg>
  );
}

// Ink splat the title's last word lands on — same shape as the hero word splash.
function InkSplash({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 46" preserveAspectRatio="none" fill="currentColor" className={className} aria-hidden>
      <path d="M60 3c14-3 34 0 43 8 8 7 15 12 13 20s-8 10-18 11c-9 1-18 8-30 8s-26-2-34-7C26 39 12 38 8 30 4 23 10 15 20 11 30 7 46 6 60 3Z" />
      <circle cx="13" cy="9" r="3" />
      <circle cx="109" cy="38" r="2.5" />
      <circle cx="112" cy="7" r="2" />
    </svg>
  );
}

// Hand-drawn certificate art for the dark band — ribbon + seal, same spirit as TrustArt.
function CertArt() {
  return (
    <svg aria-hidden viewBox="0 0 200 150" className="h-28 w-auto sm:h-36">
      <g strokeLinecap="round" strokeLinejoin="round" stroke="#FFDD00" strokeWidth="3" fill="none">
        <rect x="30" y="26" width="140" height="86" rx="10" fill="none" />
        <path d="M48 52 H112 M48 68 H96" />
        <circle cx="140" cy="84" r="16" fill="#FFDD00" stroke="none" />
        <path d="M133 84 l5 5 9 -10" stroke="#141414" strokeWidth="4" />
        <path d="M134 98 l-8 26 14 -10 14 10 -8 -26" />
        <path d="M48 88 Q60 82 72 88" strokeWidth="4" />
      </g>
    </svg>
  );
}

const tones = [
  "bg-[#eae4fa]",
  "bg-[#fff3d6]",
  "bg-[#ffe6d0]",
  "bg-[#dde9f7]",
  "bg-[#e3efdd]",
  "bg-[#f9e3ea]",
] as const;

export default async function PathPage({ params }: PageProps<"/[locale]/path">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await getSession();
  const done = progressMap(session ? await safe(() => progressFor(session.active.$id), []) : []);
  const mine = session ? pathFor(session.active) : null;

  // Last word of the localized title rides the ink splash, like the home hero.
  const title = t({ ar: "مسارات التعلّم", en: "Learning paths", fr: "Parcours d'apprentissage" });
  const cut = title.lastIndexOf(" ");
  const [lead, last] = cut > 0 ? [title.slice(0, cut), title.slice(cut + 1)] : ["", title];

  return (
    <>
      {/* Merged sun hero — flush under the site header, like the home hero */}
      <section className="relative overflow-hidden bg-sun text-ink">
        <InkSplash className="pointer-events-none absolute -start-10 top-8 w-48 -rotate-6 text-ink/10" />
        <InkSplash className="pointer-events-none absolute -end-8 bottom-6 w-56 rotate-[170deg] text-ink/10" />
        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pb-12 pt-8 text-center sm:pb-14">
          <PlaneArt />
          <h1 className="mt-4 max-w-3xl font-display text-balance text-[2rem] font-medium leading-[1.15] tracking-tight sm:text-[2.6rem]">
            {lead}{" "}
            <span className="relative inline-block">
              <InkSplash className="absolute -inset-y-2 -inset-x-3 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)] text-ink" />
              <span className="relative font-hand text-[1.12em] text-sun">{last}</span>
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[0.95rem] leading-relaxed text-ink/75 sm:text-lg">
            {t({
              ar: "ستة مسارات مرتّبة من البداية إلى مشروع ختامي. أنهِ كل دروس المسار المتاحة لتحصل على شهادة إتمام برمز تحقق.",
              en: "Six ordered paths from the first hello to a capstone. Finish every available lesson in a path to earn a completion certificate with a verification code.",
              fr: "Six parcours ordonnés, du premier bonjour au projet final. Terminez un parcours pour obtenir un certificat vérifiable.",
            })}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[13px] font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-ink/10">
              <MapPinned className="size-4" aria-hidden />{paths.length} {t({ ar: "مسارات", en: "paths", fr: "parcours" })}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-ink/10">
              <Award className="size-4" aria-hidden />{t({ ar: "شهادة برمز تحقق", en: "Verifiable certificate", fr: "Certificat vérifiable" })}
            </span>
            {mine ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sun">
                <Sparkles className="size-4" aria-hidden />
                {t({ ar: "مسارك", en: "Your path", fr: "Votre parcours" })}: <span lang="en">{mine.name}</span>
              </span>
            ) : (
              <Link href="/setup/profile" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-sun shadow-sm transition hover:bg-[#2a2a2a]">
                {t({ ar: "اعرف مسارك المناسب", en: "Find your path", fr: "Trouver mon parcours" })}
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </section>

      <LearnShell active="/path">
      <Page>
        <div className="grid gap-6 lg:grid-cols-2">
          {paths.map((p, pi) => {
            const available = p.lessons.filter((id) => lessonById(id));
            const completed = available.filter((id) => done.get(id)?.status === "completed").length;
            const pct = available.length ? Math.round((completed / available.length) * 100) : 0;
            const isMine = mine?.id === p.id;
            return (
              <div key={p.id} id={p.id} className={`scroll-mt-36 overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${isMine ? "border-ink/40 ring-2 ring-ink/10" : "border-ink/10"}`}>
                {/* Pastel path header — same card tones as the home unit scroller */}
                <div className={`px-5 pb-4 pt-5 ${tones[pi % tones.length]}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-[20px] font-black tracking-tight text-ink" lang="en">{p.name}</h2>
                      <p className="mt-1 text-[12.5px] font-medium leading-snug text-ink/60" lang="en">{p.audience}</p>
                    </div>
                    <span className="flex shrink-0 flex-col items-end gap-1.5">
                      {isMine && <Badge tone="brand">{t({ ar: "مسارك", en: "Your path", fr: "Votre parcours" })}</Badge>}
                      {session && <Badge>{`${completed}/${available.length}`}</Badge>}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
                      <span className="block h-full rounded-full bg-ink transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[12px] font-black text-ink" dir="ltr">{pct}%</span>
                  </div>
                </div>
                <ol className="divide-y divide-rule">
                  {p.lessons.map((id) => {
                    const l = lessonById(id);
                    const entry = indexById(id);
                    const st = done.get(id)?.status;
                    return (
                      <li key={id} className="flex items-center gap-3 px-4 py-2.5 text-[14px]">
                        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-panel text-[11px] font-black text-ink/60" dir="ltr">{id.replace("L", "")}</span>
                        {l ? (
                          <Link href={`/lessons/${l.slug}`} className="flex-1 font-medium text-link hover:underline" lang="en">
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
              </div>
            );
          })}
        </div>

        {/* Dark certificate band — same ink-section language as the home trust block */}
        <section className="mt-10 overflow-hidden rounded-2xl bg-ink">
          <div className="flex flex-wrap items-center gap-6 px-6 py-7 sm:px-9">
            <CertArt />
            <div className="min-w-60 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sun/70">
                {t({ ar: "المكافأة", en: "The reward", fr: "La récompense" })}
              </p>
              <h2 className="mt-2 font-display text-xl font-bold leading-snug text-sun sm:text-2xl">
                {t({ ar: "أنهِ مساراً كاملاً — واحصل على شهادة برمز تحقق.", en: "Finish a full path — earn a certificate with a verification code.", fr: "Terminez un parcours — obtenez un certificat vérifiable." })}
              </h2>
              <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-white/60">
                {t({
                  ar: "كل مسار ينتهي بمشروع ختامي. عند إكمال الدروس المتاحة تُصدر المنصة شهادة إتمام يمكن لأي أحد التحقق منها.",
                  en: "Every path ends with a capstone. Complete the available lessons and the platform issues a completion certificate anyone can verify.",
                  fr: "Chaque parcours se termine par un projet final. Terminez les leçons et la plateforme délivre un certificat vérifiable par tous.",
                })}
              </p>
            </div>
            <Link
              href="/certificates"
              className="inline-flex items-center gap-2 rounded-full bg-sun px-5 py-2.5 text-[13px] font-bold text-ink transition hover:bg-sun-deep"
            >
              <Award className="size-4" aria-hidden />
              {t({ ar: "شهاداتي", en: "My certificates", fr: "Mes certificats" })}
            </Link>
          </div>
        </section>
      </Page>
      </LearnShell>
    </>
  );
}
