import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { RotatingWord } from "@/components/RotatingWord";
import { formatMoney } from "@/lib/money";
import { getCurrency } from "@/lib/money-server";
import { pricing } from "@/lib/content/public";
import { courseUnits } from "@/lib/course";
import { UnitScroller } from "@/components/learn/UnitScroller";

const features = ["arabic", "levels", "safe", "verified"] as const;

// Small ink illustration drawn in the same spirit as the reference hero:
// two paper planes leaving a looped trail, for practice that travels.
function PlaneArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 260 110"
      className="mx-auto h-14 w-auto text-ink sm:h-[4.25rem]"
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

// Hand-drawn style art for the trust cards: our own shapes, no stock photos.
function TrustArt({ kind }: { kind: "teachers" | "practice" | "family" }) {
  return (
    <svg aria-hidden viewBox="0 0 200 150" className="mt-auto h-36 w-full pt-4">
      {kind === "teachers" && (
        <g strokeLinecap="round" strokeLinejoin="round" stroke="#141414" strokeWidth="3" fill="none">
          <circle cx="70" cy="55" r="22" fill="#FFF6BF" />
          <path d="M40 140 Q45 88 70 84 Q95 88 100 140" fill="#1A6FB0" />
          <circle cx="130" cy="60" r="20" fill="#FFF6BF" />
          <path d="M104 140 Q110 92 130 88 Q152 92 158 140" fill="#FFDD00" />
          <path d="M140 124 L176 100" stroke="#B8650C" strokeWidth="5" />
        </g>
      )}
      {kind === "practice" && (
        <g strokeLinecap="round" strokeLinejoin="round" stroke="#141414" strokeWidth="3" fill="none">
          <rect x="30" y="20" width="62" height="112" rx="10" fill="#FFFFFF" />
          <rect x="100" y="40" width="80" height="64" rx="8" fill="#141414" />
          <path d="M112 60 H164 M112 74 H150 M112 88 H158" stroke="#FFDD00" />
          <path d="M44 50 H76 M44 66 H70" />
          <path d="M150 120 Q170 100 186 120" stroke="#1A6FB0" strokeWidth="4" />
        </g>
      )}
      {kind === "family" && (
        <g strokeLinecap="round" strokeLinejoin="round" stroke="#141414" strokeWidth="3" fill="none">
          <circle cx="60" cy="52" r="20" fill="#FFF6BF" />
          <path d="M30 140 Q34 92 60 88 Q86 92 90 140" fill="#FFDD00" />
          <circle cx="132" cy="46" r="16" fill="#FFF6BF" />
          <circle cx="160" cy="62" r="12" fill="#FFF6BF" />
          <path d="M108 140 Q112 98 132 94 Q154 98 158 140" fill="#1A6FB0" />
          <path d="M70 26 Q80 10 96 22" stroke="#B8650C" strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}

// Small stroke icons for the trust-card tiles.
function TrustIcon({ kind }: { kind: "teachers" | "practice" | "family" }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-5 w-5",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (kind) {
    case "teachers":
      return (
        <svg {...common}>
          <path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6l7-3z" />
          <path d="M9 11.5l2 2 4-4.5" />
        </svg>
      );
    case "practice":
      return (
        <svg {...common}>
          <path d="M20 12a8 8 0 1 1-2.4-5.7" />
          <path d="M20 3v5h-5" />
        </svg>
      );
    case "family":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 19.5c.4-3.3 2.7-5.5 5.5-5.5s5.1 2.2 5.5 5.5" />
          <circle cx="17" cy="9.5" r="2.4" />
          <path d="M17.5 14.5c2 0 3.6 1.7 3.9 4" />
        </svg>
      );
  }
}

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
function PhoneArt({ tone }: { tone: "ink" | "sun" }) {
  const screen = tone === "ink" ? "#141414" : "#91000A";
  const accent = tone === "ink" ? "#FFDD00" : "#1A6FB0";
  return (
    <svg aria-hidden viewBox="0 0 260 260" className="h-full w-full">
      <rect x="20" y="30" width="118" height="220" rx="22" fill="#141414" />
      <rect x="27" y="40" width="104" height="200" rx="16" fill={screen} />
      <circle cx="79" cy="66" r="7" fill="#000000" opacity="0.5" />
      <rect x="40" y="88" width="78" height="14" rx="7" fill={tone === "ink" ? "#FFFFFF" : "#141414"} opacity="0.9" />
      <rect x="40" y="110" width="60" height="14" rx="7" fill={tone === "ink" ? "#FFFFFF" : "#141414"} opacity="0.55" />
      <circle cx="58" cy="164" r="14" fill={accent} />
      <rect x="78" y="156" width="46" height="8" rx="4" fill={tone === "ink" ? "#FFFFFF" : "#141414"} opacity="0.8" />
      <rect x="78" y="172" width="30" height="8" rx="4" fill={tone === "ink" ? "#FFFFFF" : "#141414"} opacity="0.5" />
      <rect x="40" y="200" width="64" height="14" rx="7" fill={accent} />
      <rect x="150" y="60" width="96" height="180" rx="18" fill="#DDE9E1" />
      <rect x="156" y="70" width="84" height="160" rx="13" fill="#FFFFFF" />
      <rect x="164" y="86" width="68" height="22" rx="11" fill="#FFF6BF" />
      <rect x="164" y="118" width="50" height="10" rx="5" fill="#CBD5E1" />
      <rect x="164" y="134" width="60" height="10" rx="5" fill="#CBD5E1" />
      <rect x="164" y="160" width="68" height="28" rx="14" fill="#FFF6BF" />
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

const heroFacts = [
  {
    key: "hero1",
    href: "/how-it-works",
    icon: <path d="M4 19h16M7 19v-6M12 19V8M17 19v-9" />,
  },
  {
    key: "hero2",
    href: "/pricing",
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
    href: "/contact",
    icon: (
      <>
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  },
] as const;

// Pastel card tones for the guided-course unit scroller (ink text on all).
const unitTones = [
  "bg-[#eae4fa]",
  "bg-[#fff3d6]",
  "bg-[#ffe6d0]",
  "bg-[#dde9f7]",
  "bg-[#e3efdd]",
  "bg-[#f9e3ea]",
] as const;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  const currency = await getCurrency();
  const priceOf = (slug: string) => {
    const plan = pricing.plans.find((p) => p.slug === slug);
    return plan ? formatMoney(plan.priceDzd, currency, locale) : "—";
  };

  return (
    <>
      {/* Signature yellow hero — bold ink headline on sun, like the reference */}
      <section className="bg-sun text-ink">
        <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-6 pt-5 text-center sm:pt-7">
          <PlaneArt />
          <h1 className="mt-4 max-w-3xl font-display text-balance text-[2rem] font-medium leading-[1.12] tracking-tight sm:text-[2.6rem] lg:text-[3rem]">
            {t("heroLead")}{" "}
            <RotatingWord words={[1, 2, 3, 4, 5].map((i) => t(`heroWord${i}`))} className="font-hand text-[1.12em]" />
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[0.95rem] leading-relaxed text-ink/75 sm:text-lg">
            {t("subtitle")}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link
              href="/setup/profile"
              className="group inline-flex items-center gap-2 rounded-md bg-ink px-6 py-3 font-sans text-[15px] font-bold uppercase tracking-wide text-sun shadow-[0_6px_16px_-6px_rgba(20,20,20,0.35)] transition hover:bg-[#2a2a2a]"
            >
              <span className="relative pb-0.5">
                {t("primaryCta")}
                <svg aria-hidden viewBox="0 0 76 8" preserveAspectRatio="none" className="absolute -bottom-1 start-0 h-[6px] w-full text-sun/90 transition group-hover:text-white">
                  <path d="M1 5 Q 10.5 1, 19.5 5 T 38 5 T 56.5 5 T 75 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </span>
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 border-b-2 border-ink/40 pb-1 font-sans text-[15px] font-bold text-ink transition-colors hover:border-ink"
            >
              {t("secondaryCta")}
            </Link>
          </div>
        </div>
      </section>

      {/* "A platform built around your progress" — moved above the units scroller */}
      <section className="bg-ink">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-3xl py-14 sm:py-16">
          <h2 className="font-display text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            <span className="bg-sun box-decoration-clone px-2 py-0.5">{t("trustTitle")}</span>
          </h2>
          <div className="mt-5 space-y-4 text-base leading-8 text-white/85">
            <p>{t("trustIntro")}</p>
            <p className="text-white/55">{t("trustBody")}</p>
          </div>
          <ul className="mt-8 grid gap-3 border-t border-white/15 pt-8 sm:grid-cols-3">
            {heroFacts.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="group flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3.5 text-sm font-semibold text-ink transition hover:border-ink hover:bg-sun-soft"
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0 text-link"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {item.icon}
                  </svg>
                  <span className="flex-1">{t(item.key)}</span>
                  <span aria-hidden className="text-muted transition group-hover:translate-x-0.5 group-hover:text-ink">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <span className="mt-6 inline-flex rounded-full bg-sun px-4 py-1.5 text-sm font-bold text-ink">
            {t("trustBadge")}
          </span>
          </div>
        </div>
      </section>

      {/* Guided-course unit cards — horizontal peek scroller under the hero */}
      <section className="bg-panel pb-12 pt-10 sm:pb-14 sm:pt-12" aria-labelledby="home-units">
        <div className="mx-auto max-w-6xl px-5 text-center sm:px-8">
          <p className="inline-flex items-center rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-sun">
            {t("unitsEyebrow")}
          </p>
          <h2 id="home-units" className="mt-4 font-display text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">
            {t("unitsTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-pretty text-[15px] leading-relaxed text-muted">{t("unitsSub")}</p>
        </div>
        <UnitScroller scrollLabel={t("unitsScroll")}>
          {courseUnits.map((u, i) => (
            <Link
              key={u.slug}
              href={`/course/${u.slug}`}
              className={`group/card flex w-[238px] shrink-0 snap-start flex-col rounded-2xl p-3.5 ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-[0_16px_32px_-14px_rgba(20,20,20,0.35)] sm:w-[252px] ${unitTones[i % unitTones.length]}`}
            >
              <span className="self-start rounded-md bg-white px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink shadow-sm">
                {t("unit", { n: u.n })}
              </span>
              <span className="mt-2.5 min-h-12 font-display text-[19px] font-bold leading-snug text-ink">{u.title}</span>
              <span className="relative mt-3 block overflow-hidden rounded-xl">
                <img
                  src={`/covers/unit-${String(u.n).padStart(2, "0")}.webp`}
                  alt=""
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-300 group-hover/card:scale-[1.04]"
                />
                <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/90 px-3.5 py-1.5 text-[11.5px] font-bold text-sun shadow transition group-hover/card:bg-ink">
                  {t("tryLesson")}
                </span>
              </span>
            </Link>
          ))}
          <Link
            href="/course"
            className="flex w-[180px] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-2xl bg-ink text-center ring-1 ring-ink transition hover:-translate-y-1 hover:shadow-[0_16px_32px_-14px_rgba(20,20,20,0.5)]"
          >
            <span aria-hidden className="grid size-11 place-items-center rounded-full bg-sun text-ink">
              <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
            <span className="px-4 font-display text-[15px] font-bold leading-tight text-sun">{t("unitsAll")}</span>
          </Link>
        </UnitScroller>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <section className="grid gap-5 pb-4 sm:grid-cols-3">
          {(["teachers", "practice", "family"] as const).map((key) => (
            <article
              key={key}
              className="group flex flex-col overflow-hidden rounded-2xl bg-ink text-white shadow-[0_18px_38px_-18px_rgba(20,20,20,0.55)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_26px_48px_-16px_rgba(20,20,20,0.6)]"
            >
              <div className="flex-1 p-6 pb-7 sm:p-7">
                <span className="grid size-11 place-items-center rounded-xl bg-sun text-ink shadow-[0_10px_20px_-8px_rgba(255,221,0,0.7)]">
                  <TrustIcon kind={key} />
                </span>
                <h3 className="mt-5 text-xl font-bold leading-snug text-white">
                  {t(`trustCards.${key}.title`)}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                  {t(`trustCards.${key}.body`)}
                </p>
                <Link
                  href="/about"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-sun underline-offset-4 hover:underline"
                >
                  {t(`trustCards.${key}.link`)} <span aria-hidden className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100">→</span>
                </Link>
              </div>
              <div className="bg-sun px-6 sm:px-7">
                <TrustArt kind={key} />
              </div>
            </article>
          ))}
        </section>

        <section className="grid gap-4 py-12 sm:grid-cols-2">
          <figure className="overflow-hidden rounded-2xl border border-line bg-white">
            <Image
              src="/images/learn-english-globe.webp"
              alt={t("media.globeAlt")}
              width={450}
              height={330}
              sizes="(min-width: 640px) 50vw, 100vw"
              className="h-64 w-full object-cover"
            />
            <figcaption className="border-t border-line p-5 text-sm font-semibold text-ink">
              {t("media.globeCaption")}
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-2xl border border-line bg-white">
            <Image
              src="/images/learn-english-sign.webp"
              alt={t("media.signAlt")}
              width={690}
              height={322}
              sizes="(min-width: 640px) 50vw, 100vw"
              className="h-64 w-full object-cover"
            />
            <figcaption className="border-t border-line p-5 text-sm font-semibold text-ink">
              {t("media.signCaption")}
            </figcaption>
          </figure>
        </section>

        <section className="grid gap-5 py-10 sm:py-14 lg:grid-cols-[0.9fr_1.6fr]">
          <article className="relative flex min-h-[360px] flex-col overflow-hidden rounded-2xl border border-line bg-sun-soft p-7 sm:p-8">
            <h2 className="font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
              {t("showcase.motivate.title")}
            </h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/75 sm:text-base">
              {t("showcase.motivate.body")}
            </p>
            <div className="mt-auto flex h-56 items-end justify-center gap-2 pt-6">
              <div className="h-full w-40 -rotate-6 translate-y-6">
                <PhoneArt tone="ink" />
              </div>
              <div className="h-full w-40 rotate-6 translate-y-2">
                <PhoneArt tone="sun" />
              </div>
            </div>
          </article>

          <article className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-info-soft p-7 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
              <div>
                <h2 className="font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
                  {t("showcase.programmes.title")}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/75 sm:text-base">
                  {t("showcase.programmes.body")}
                </p>
              </div>
              <div aria-hidden className="hidden h-44 w-32 md:block">
                <PhoneArt tone="sun" />
              </div>
            </div>

            <ul className="mt-6 flex flex-wrap gap-2.5">
              {programmeChips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-ink"
                >
                  <ChipIcon kind={chip} />
                  {t(`showcase.chips.${chip}`)}
                </li>
              ))}
            </ul>

            <ol className="mt-6 grid grid-cols-5 gap-2 rounded-xl bg-white p-4 text-center">
              {levels.map((level) => (
                <li key={level.code}>
                  <p className="text-xl font-extrabold text-ink sm:text-2xl">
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
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("featuresTitle")}
          </h2>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {features.map((feature) => (
              <article
                key={feature}
                className="rounded-xl border border-line bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-link/40 hover:shadow-[0_10px_24px_-14px_rgba(20,20,20,0.25)]"
              >
                <h3 className="text-base font-bold text-ink">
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
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t("plans.title")}
          </h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <article className="flex flex-col rounded-2xl border border-line bg-white p-6 sm:p-7">
              <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{t("plans.easy.kicker")}</p>
              <h3 className="mt-2 text-2xl font-bold text-ink">{t("plans.easy.name")}</h3>
              <p className="mt-3 text-sm leading-relaxed text-text">{t("plans.easy.body")}</p>
              <ul className="mt-5 space-y-2 text-sm text-text">
                <li>✓ {t("plans.easy.f1")}</li>
                <li>✓ {t("plans.easy.f2")}</li>
                <li>✓ {t("plans.easy.f3")}</li>
              </ul>
              <p className="mt-auto pt-8 text-sm text-muted">{t("plans.from")} <span className="text-xl font-bold text-ink">{priceOf("basic")}</span>{t("plans.perMonth")}</p>
              <Link href="/subscription" className="mt-3 rounded-md bg-ink px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#2a2a2a]">{t("plans.easy.cta")}</Link>
            </article>
            <article className="flex flex-col rounded-2xl border border-sun-deep bg-sun p-6 sm:p-7">
              <p className="text-[11px] font-bold uppercase tracking-widest text-ink/60">{t("plans.fast.kicker")}</p>
              <h3 className="mt-2 text-2xl font-bold text-ink">{t("plans.fast.name")}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/80">{t("plans.fast.body")}</p>
              <ul className="mt-5 space-y-2 text-sm text-ink">
                <li>✓ {t("plans.fast.f1")}</li>
                <li>✓ {t("plans.fast.f2")}</li>
                <li>✓ {t("plans.fast.f3")}</li>
              </ul>
              <p className="mt-auto pt-8 text-sm text-ink/70">{t("plans.from")} <span className="text-xl font-bold text-ink">{priceOf("advanced")}</span>{t("plans.perMonth")}</p>
              <Link href="/subscription" className="mt-3 rounded-md bg-link px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-link-hover">{t("plans.fast.cta")}</Link>
            </article>
            <article className="flex flex-col rounded-2xl bg-ink p-6 text-white sm:p-7">
              <p className="text-[11px] font-bold uppercase tracking-widest text-sun">{t("plans.team.kicker")}</p>
              <h3 className="mt-2 text-2xl font-bold text-white">{t("plans.team.name")}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/85">{t("plans.team.body")}</p>
              <ul className="mt-5 space-y-2 text-sm">
                <li>✓ {t("plans.team.f1")}</li>
                <li>✓ {t("plans.team.f2")}</li>
                <li>✓ {t("plans.team.f3")}</li>
              </ul>
              <Link href="/partnerships" className="mt-auto rounded-md bg-sun px-5 py-3 text-center text-sm font-bold text-ink transition hover:bg-sun-deep">{t("plans.team.cta")}</Link>
            </article>
          </div>
        </section>

        <section className="pb-16 pt-4 sm:pb-20">
          <div className="rounded-2xl bg-ink px-6 py-10 text-white sm:px-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {t("ctaTitle")}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
                  {t("ctaBody")}
                </p>
              </div>
              <Link
                href="/register"
                className="shrink-0 rounded-md bg-sun px-7 py-3 text-sm font-bold text-ink transition hover:bg-sun-deep"
              >
                {t("ctaButton")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
