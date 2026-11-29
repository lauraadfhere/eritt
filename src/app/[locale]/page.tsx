import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const features = ["arabic", "levels", "safe", "verified"] as const;

// Hand-drawn style art for the trust cards: our own shapes, no stock photos.
function TrustArt({ kind }: { kind: "teachers" | "practice" | "family" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 150"
      className="mt-auto h-36 w-full pt-4"
    >
      {kind === "teachers" && (
        <g strokeLinecap="round" strokeLinejoin="round" stroke="#164B3B" strokeWidth="3" fill="none">
          <circle cx="70" cy="55" r="22" fill="#FFF8EE" />
          <path d="M40 140 Q45 88 70 84 Q95 88 100 140" fill="#2B8060" />
          <circle cx="130" cy="60" r="20" fill="#FFF8EE" />
          <path d="M104 140 Q110 92 130 88 Q152 92 158 140" fill="#84C999" />
          <path d="M140 124 L176 100" stroke="#F4BD65" strokeWidth="5" />
        </g>
      )}
      {kind === "practice" && (
        <g strokeLinecap="round" strokeLinejoin="round" stroke="#164B3B" strokeWidth="3" fill="none">
          <rect x="30" y="20" width="62" height="112" rx="10" fill="#FFFFFF" />
          <rect x="100" y="40" width="80" height="64" rx="8" fill="#2B8060" />
          <path d="M112 60 H164 M112 74 H150 M112 88 H158" stroke="#CDEAD2" />
          <path d="M44 50 H76 M44 66 H70" />
          <path d="M150 120 Q170 100 186 120" stroke="#F4BD65" strokeWidth="4" />
        </g>
      )}
      {kind === "family" && (
        <g strokeLinecap="round" strokeLinejoin="round" stroke="#164B3B" strokeWidth="3" fill="none">
          <circle cx="60" cy="52" r="20" fill="#FFF8EE" />
          <path d="M30 140 Q34 92 60 88 Q86 92 90 140" fill="#84C999" />
          <circle cx="132" cy="46" r="16" fill="#FFF8EE" />
          <circle cx="160" cy="62" r="12" fill="#FFF8EE" />
          <path d="M108 140 Q112 98 132 94 Q154 98 158 140" fill="#F4BD65" />
          <path d="M70 26 Q80 10 96 22" stroke="#F4BD65" strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}

const alphabetLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const programmeChips = [
  "lessons",
  "grammar",
  "listening",
  "writing",
  "story",
  "vocabulary",
  "pronunciation",
  "interactive",
] as const;

const levels = [
  { code: "A1", key: "beginner" },
  { code: "A2", key: "elementary" },
  { code: "B1", key: "intermediate" },
  { code: "B2", key: "upperIntermediate" },
  { code: "C1", key: "advanced" },
] as const;

// Small stroke icons for the programme chips.
function ChipIcon({ kind }: { kind: (typeof programmeChips)[number] }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-4 w-4 shrink-0",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (kind) {
    case "lessons":
      return (
        <svg {...common}>
          <rect x="3" y="6" width="13" height="12" rx="2" />
          <path d="M16 10l5-3v10l-5-3" />
        </svg>
      );
    case "grammar":
      return (
        <svg {...common}>
          <path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4z" />
          <path d="M20 5h-7" />
        </svg>
      );
    case "listening":
      return (
        <svg {...common}>
          <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
          <rect x="3" y="14" width="4" height="6" rx="1" />
          <rect x="17" y="14" width="4" height="6" rx="1" />
        </svg>
      );
    case "writing":
      return (
        <svg {...common}>
          <path d="M4 20l4-1 11-11-3-3L5 16z" />
        </svg>
      );
    case "story":
      return (
        <svg {...common}>
          <path d="M2 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H2z" />
          <path d="M22 5h-7a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h8z" />
        </svg>
      );
    case "vocabulary":
      return (
        <svg {...common}>
          <path d="M4 5h9M8.5 5c0 5-2 8-4.5 9M6 9c1.5 2 3.5 3.5 6 4" />
          <path d="M14 20l3.5-9 3.5 9M15.2 17h4.6" />
        </svg>
      );
    case "pronunciation":
      return (
        <svg {...common}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
      );
    case "interactive":
      return (
        <svg {...common}>
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2" />
        </svg>
      );
  }
}

// Our own phone-style illustration, drawn in SVG (no stock images).
function PhoneArt({ tone }: { tone: "dark" | "mint" }) {
  const screen = tone === "dark" ? "#183B30" : "#2B8060";
  const accent = tone === "dark" ? "#A6E5B4" : "#F4BD65";
  return (
    <svg aria-hidden viewBox="0 0 260 260" className="h-full w-full">
      <rect x="20" y="30" width="118" height="220" rx="22" fill="#122A24" />
      <rect x="27" y="40" width="104" height="200" rx="16" fill={screen} />
      <circle cx="79" cy="66" r="7" fill="#122A24" opacity="0.5" />
      <rect x="40" y="88" width="78" height="14" rx="7" fill="#FFFFFF" opacity="0.9" />
      <rect x="40" y="110" width="60" height="14" rx="7" fill="#FFFFFF" opacity="0.6" />
      <circle cx="58" cy="164" r="14" fill={accent} />
      <rect x="78" y="156" width="46" height="8" rx="4" fill="#FFFFFF" opacity="0.8" />
      <rect x="78" y="172" width="30" height="8" rx="4" fill="#FFFFFF" opacity="0.5" />
      <rect x="40" y="200" width="64" height="14" rx="7" fill={accent} />
      <rect x="150" y="60" width="96" height="180" rx="18" fill="#DDE9E1" />
      <rect x="156" y="70" width="84" height="160" rx="13" fill="#FFFFFF" />
      <rect x="164" y="86" width="68" height="22" rx="11" fill="#CDEAD2" />
      <rect x="164" y="118" width="50" height="10" rx="5" fill="#CBD5E1" />
      <rect x="164" y="134" width="60" height="10" rx="5" fill="#CBD5E1" />
      <rect x="164" y="160" width="68" height="28" rx="14" fill="#FFD6CF" />
    </svg>
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(
        routing.locales.map((code) => [code, `/${code}`]),
      ),
    },
  };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });

  return (
    <>
      <div className="home-page">
        <section className="w-full sm:px-6 lg:px-8">
          <div className="relative isolate mx-auto w-full max-w-7xl overflow-hidden bg-header text-white sm:shadow-[0_22px_45px_-30px_rgba(0,0,0,0.55)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 start-0 -z-10 flex w-full items-center lg:w-1/2"
          >
            <div className="hero-alphabet flex w-max">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex items-center gap-5 pe-5 sm:gap-7 sm:pe-7">
                  {alphabetLetters.map((letter, index) =>
                    index % 9 === 4 ? (
                      <span
                        key={`${copy}-${letter}`}
                        className="font-display text-[2.1rem] leading-none text-accent/15 sm:text-[2.7rem]"
                      >
                        ✳
                      </span>
                    ) : (
                      <span
                        key={`${copy}-${letter}`}
                        className={`font-display text-[3.4rem] leading-none sm:text-[4.6rem] ${
                          index % 5 === 0
                            ? "hero-alphabet-outline"
                            : index % 3 === 0
                              ? "italic text-white/[0.04]": "text-white/[0.035]"
                        }`}
                      >
                        {letter}
                      </span>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="grid w-full items-stretch lg:grid-cols-2">
            <div className="relative flex items-center px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
              <div className="w-full max-w-[32rem]">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C3F0CF]">
                {t("eyebrow")}
              </p>
              <h1 className="mt-3 text-balance font-links text-[1.7rem] font-extrabold leading-[1.15] tracking-tight text-brand sm:text-[2.15rem] lg:text-[2.45rem]">
                {t("title")}
              </h1>

              <svg
                aria-hidden
                viewBox="0 0 200 16"
                className="mt-1 h-4 w-52 text-accent sm:w-64"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              >
                <path d="M3 11c26-8 52-8 78-2s52 6 78-4" />
                <path d="M28 14c34-3 78-3 112-1" opacity="0.55" />
              </svg>

              <p className="mt-3 max-w-xl text-pretty font-links text-[0.95rem] leading-relaxed text-white/75 sm:text-base">
                {t("subtitle")}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link
                  href="/register"
                  className="group inline-flex items-center gap-2 border-b-2 border-accent/60 pb-1 font-links text-base font-semibold text-white transition-colors hover:border-accent hover:text-accent"
                >
                  {t("primaryCta")}
                  <svg
                    aria-hidden
                    viewBox="0 0 20 20"
                    className="h-4 w-4 rtl:-scale-x-100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 10h12M11 5l5 5-5 5" />
                  </svg>
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border-b-2 border-white/25 pb-1 font-links text-sm font-medium text-white/70 transition-colors hover:border-white/60 hover:text-white"
                >
                  {t("secondaryCta")}
                </Link>
              </div>
              </div>
            </div>

            <div className="relative min-h-[220px] sm:min-h-[300px] lg:min-h-[320px]">
              <Image
                src="/images/hero-classroom.webp"
                alt={t("heroImageAlt")}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="w-full bg-[#FFE53B]">
            <ul className="relative grid w-full px-5 py-4 text-black sm:grid-cols-3 sm:px-6">
              {[
                {
                  key: "hero1",
                  icon: <path d="M4 19h16M7 19v-6M12 19V8M17 19v-9" />,
                },
                {
                  key: "hero2",
                  icon: (
                    <>
                      <path d="M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
                      <path d="M2.5 19.5a6 6 0 0 1 12 0" />
                      <path d="M16 5.4a3 3 0 0 1 0 5.2" />
                      <path d="M17.5 19.5a6 6 0 0 0-2.6-4.9" />
                    </>
                  ),
                },
                {
                  key: "hero3",
                  icon: (
                    <>
                      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </>
                  ),
                },
              ].map((item, index) => (
                <li
                  key={item.key}
                  className={`group relative isolate flex items-center justify-center gap-3 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5 hover:before:bg-black/[0.07] motion-reduce:hover:translate-y-0 before:absolute before:inset-y-0 before:-inset-x-2 before:-z-10 before:rounded-xl before:bg-transparent before:transition-colors before:duration-200 sm:justify-start ${
                    index > 0 ? "sm:ps-6" : ""
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <svg
                      aria-hidden
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {item.icon}
                    </svg>
                  </span>
                  {t(item.key)}
                </li>
              ))}
            </ul>
          </div>
          </div>
        </section>

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <section className="mt-10 grid gap-6 rounded-3xl bg-[#4A3427] px-6 py-10 shadow-[0_24px_50px_-34px_rgba(74,52,39,0.75)] sm:px-10 sm:py-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="max-w-xl text-balance font-display text-3xl font-bold leading-tight tracking-tight text-[#FBF3E7] sm:text-4xl">
              {t("trustTitle")}
            </h2>
            <span className="mt-5 inline-flex rounded-full bg-[#F7EADB] px-3.5 py-1.5 text-sm font-semibold text-[#5A3B27]">
              {t("trustBadge")}
            </span>
          </div>
          <div className="space-y-3 text-base leading-7 text-[#F3E7DA] sm:text-lg sm:leading-8">
            <p>{t("trustIntro")}</p>
            <p className="text-[#DCC6B2]">{t("trustBody")}</p>
          </div>
        </section>

        <section className="grid gap-4 py-12 sm:grid-cols-3">
          {(
            [
              { key: "teachers", tone: "bg-[#F0F4EC]" },
              { key: "practice", tone: "bg-[#EAF3F8]" },
              { key: "family", tone: "bg-[#FBF0E4]" },
            ] as const
          ).map(({ key, tone }) => (
            <article
              key={key}
              className={`flex flex-col overflow-hidden rounded-3xl border border-white p-6 shadow-[0_8px_30px_rgba(27,54,39,0.04)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(27,54,39,0.09)] sm:p-7 ${tone}`}
            >
              <h3 className="font-display text-xl font-bold leading-snug text-foreground">
                {t(`trustCards.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                {t(`trustCards.${key}.body`)}
              </p>
              <Link
                href="/about"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4 hover:no-underline"
              >
                {t(`trustCards.${key}.link`)} <span aria-hidden>→</span>
              </Link>
              <TrustArt kind={key} />
            </article>
          ))}
        </section>

        <section className="grid gap-4 py-12 sm:grid-cols-2">
          <figure className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <Image
              src="/images/learn-english-globe.webp"
              alt={t("media.globeAlt")}
              width={450}
              height={330}
              sizes="(min-width: 640px) 50vw, 100vw"
              className="h-64 w-full object-cover"
            />
            <figcaption className="p-5 text-sm font-semibold text-foreground">
              {t("media.globeCaption")}
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <Image
              src="/images/learn-english-sign.webp"
              alt={t("media.signAlt")}
              width={690}
              height={322}
              sizes="(min-width: 640px) 50vw, 100vw"
              className="h-64 w-full object-cover"
            />
            <figcaption className="p-5 text-sm font-semibold text-foreground">
              {t("media.signCaption")}
            </figcaption>
          </figure>
        </section>

        <section className="grid gap-5 py-14 sm:py-16 lg:grid-cols-[0.9fr_1.6fr]">
          <article className="relative flex min-h-[360px] flex-col overflow-hidden rounded-3xl border border-[#F0DFC8] bg-[#F8F0E5] p-7 sm:p-8">
            <h2 className="font-display text-2xl font-bold leading-snug text-foreground sm:text-3xl">
              {t("showcase.motivate.title")}
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-foreground/80 sm:text-base">
              {t("showcase.motivate.body")}
            </p>
            <div className="mt-auto flex h-56 items-end justify-center gap-2 pt-6">
              <div className="h-full w-40 -rotate-6 translate-y-6">
                <PhoneArt tone="dark" />
              </div>
              <div className="h-full w-40 rotate-6 translate-y-2">
                <PhoneArt tone="mint" />
              </div>
            </div>
          </article>

          <article className="relative flex flex-col overflow-hidden rounded-3xl border border-[#DDE9E1] bg-[#EDF4EE] p-7 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
              <div>
                <h2 className="font-display text-2xl font-bold leading-snug text-foreground sm:text-3xl">
                  {t("showcase.programmes.title")}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-foreground/80 sm:text-base">
                  {t("showcase.programmes.body")}
                </p>
              </div>
              <div aria-hidden className="hidden h-44 w-32 md:block">
                <PhoneArt tone="mint" />
              </div>
            </div>

            <ul className="mt-6 flex flex-wrap gap-2.5">
              {programmeChips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-primary-dark"
                >
                  <ChipIcon kind={chip} />
                  {t(`showcase.chips.${chip}`)}
                </li>
              ))}
            </ul>

            <ol className="mt-6 grid grid-cols-5 gap-2 rounded-2xl bg-white p-4 text-center">
              {levels.map((level) => (
                <li key={level.code}>
                  <p className="font-display text-xl font-bold text-primary-dark sm:text-2xl">
                    {level.code}
                  </p>
                  <p className="mt-1 text-[11px] leading-tight text-muted sm:text-xs">
                    {t(`showcase.levels.${level.key}`)}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-muted">{t("showcase.levelsNote")}</p>
          </article>
        </section>

        <section className="border-t border-line py-12 sm:py-14">
          <h2 className="font-display text-2xl font-bold tracking-tight text-primary-dark sm:text-3xl">
            {t("featuresTitle")}
          </h2>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {features.map((feature) => (
              <article
                key={feature}
                className="rounded-2xl border border-line bg-white p-6 shadow-[0_4px_18px_rgba(27,54,39,0.035)] transition duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
              >
                <h3 className="font-display text-base font-bold text-primary-dark">
                  {t(`features.${feature}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t(`features.${feature}.body`)}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="py-14 sm:py-16">
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("plans.title")}
          </h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <article className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_8px_30px_rgba(27,54,39,0.05)] sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary-dark/70">{t("plans.easy.kicker")}</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-foreground">{t("plans.easy.name")}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground/80">{t("plans.easy.body")}</p>
              <ul className="mt-5 space-y-2 text-sm text-foreground">
                <li>✓ {t("plans.easy.f1")}</li>
                <li>✓ {t("plans.easy.f2")}</li>
                <li>✓ {t("plans.easy.f3")}</li>
              </ul>
              <p className="mt-auto pt-8 text-sm text-muted">{t("plans.from")} <span className="text-xl font-bold text-foreground">$20</span>{t("plans.perMonth")}</p>
              <Link href="/register" className="mt-3 rounded-2xl bg-green px-5 py-3 text-center text-sm font-bold text-white transition hover:brightness-110">{t("plans.easy.cta")}</Link>
            </article>
            <article className="flex flex-col rounded-3xl border border-primary/25 bg-[#F0F5EF] p-6 shadow-[0_8px_30px_rgba(27,54,39,0.07)] sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary-dark/70">{t("plans.fast.kicker")}</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-foreground">{t("plans.fast.name")}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground/80">{t("plans.fast.body")}</p>
              <ul className="mt-5 space-y-2 text-sm text-foreground">
                <li>✓ {t("plans.fast.f1")}</li>
                <li>✓ {t("plans.fast.f2")}</li>
                <li>✓ {t("plans.fast.f3")}</li>
              </ul>
              <p className="mt-auto pt-8 text-sm text-muted">{t("plans.from")} <span className="text-xl font-bold text-foreground">$100</span>{t("plans.perMonth")}</p>
              <Link href="/register" className="mt-3 rounded-2xl bg-primary px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-primary-dark">{t("plans.fast.cta")}</Link>
            </article>
            <article className="flex flex-col rounded-3xl bg-[#183B30] p-6 text-white shadow-[0_14px_38px_rgba(18,42,36,0.18)] sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#A6E5B4]">{t("plans.team.kicker")}</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">{t("plans.team.name")}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/85">{t("plans.team.body")}</p>
              <ul className="mt-5 space-y-2 text-sm">
                <li>✓ {t("plans.team.f1")}</li>
                <li>✓ {t("plans.team.f2")}</li>
                <li>✓ {t("plans.team.f3")}</li>
              </ul>
              <Link href="/contact" className="mt-auto rounded-2xl bg-accent px-5 py-3 text-center text-sm font-bold text-foreground transition hover:brightness-110">{t("plans.team.cta")}</Link>
            </article>
          </div>
        </section>

        <section className="pb-16 pt-4 sm:pb-20">
          <div className="rounded-3xl bg-[#173b30] px-6 py-8 text-white shadow-[0_18px_44px_rgba(18,42,36,0.16)] sm:px-10 sm:py-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {t("ctaTitle")}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85">
                  {t("ctaBody")}
                </p>
              </div>
              <Link
                href="/register"
                className="shrink-0 rounded-full bg-accent px-6 py-2.5 text-sm font-bold text-foreground transition hover:brightness-110"
              >
                {t("ctaButton")}
              </Link>
            </div>
          </div>
        </section>
      </div>
      </div>
    </>
  );
}
