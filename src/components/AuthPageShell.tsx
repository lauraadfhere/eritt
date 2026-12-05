import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import Logo from "@/components/Logo";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";

type AuthPageShellProps = {
  title: string;
  description: string;
  backHome: string;
  homeEyebrow: string;
  homeTitle: string;
  homeSubtitle: string;
  imageAlt: string;
  locale: string;
  /** Optional illustration used as the page background below the yellow band. */
  bgImage?: string;
  children: ReactNode;
};

// Mini platform preview drawn in HTML — stands in for the product shot on the
// reference login page, no image asset needed.
function MiniPreview({ locale }: { locale: string }) {
  const dir = locale === "ar" ? "rtl" : "ltr";
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white text-start shadow-sm" dir={dir}>
      <div className="flex items-center gap-1.5 border-b border-line bg-panel px-3 py-2">
        <span className="size-2 rounded-full bg-danger/70" />
        <span className="size-2 rounded-full bg-sun" />
        <span className="size-2 rounded-full bg-brand" />
      </div>
      <div className="space-y-2.5 p-3">
        <div className="flex items-center justify-between rounded-md bg-ink px-3 py-2 text-white">
          <span className="text-[11px] font-bold">A1 · Starter path</span>
          <span className="rounded-sm bg-sun px-1.5 py-0.5 text-[10px] font-bold text-ink">240 XP</span>
        </div>
        {[["L01 Hello and Introductions", "92%"], ["L02 Numbers, Prices and Dinars", "85%"], ["L05 At the Café in Algiers", "3/8"]].map(
          ([name, score]) => (
            <div key={name} className="flex items-center justify-between rounded-md border border-line px-3 py-2">
              <span className="truncate text-[11px] font-medium text-text" dir="ltr">{name}</span>
              <span className="ms-2 text-[11px] font-bold text-link" dir="ltr">{score}</span>
            </div>
          ),
        )}
        <div className="flex items-center justify-between rounded-md bg-sun px-3 py-2">
          <span className="text-[11px] font-bold text-ink">{locale === "en" ? "Review deck" : locale === "fr" ? "Révision" : "مراجعة اليوم"}</span>
          <span className="text-[10px] font-bold text-ink/60">4 cards</span>
        </div>
      </div>
    </div>
  );
}

export function AuthPageShell({
  title,
  description,
  backHome,
  homeEyebrow,
  homeTitle,
  homeSubtitle,
  imageAlt,
  locale,
  bgImage,
  children,
}: AuthPageShellProps) {
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    // Fixed overlay: auth pages hide the site header/footer entirely.
    // zoom 0.9 renders the whole shell ~10% smaller, as briefed.
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-panel" style={{ zoom: 0.9 }}>
      {/* Ambient backdrop — a softened, tinted wash of the illustration so the
          low-res source reads as intentional atmosphere, not a blurry stretch.
          The crisp full-quality copy sits in the side card below. */}
      {bgImage && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bgImage}
            alt=""
            aria-hidden
            className="pointer-events-none fixed inset-0 h-full w-full scale-110 object-cover object-center blur-[3px] opacity-60"
          />
          <div aria-hidden className="pointer-events-none fixed inset-0 bg-panel/55" />
        </>
      )}
      {/* Brand band — dark ground, logo left, back-home right, art + headline centered */}
      <div className="relative overflow-hidden bg-sun pb-32 pt-5">
        {/* Left cluster — sparkles + squiggle, ink on sun */}
        <svg
          aria-hidden
          viewBox="0 0 220 160"
          className="pointer-events-none absolute start-4 top-16 h-32 w-auto text-ink sm:start-14 sm:h-40"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M42 22 l4.5 11 11 4.5 -11 4.5 -4.5 11 -4.5 -11 -11 -4.5 11 -4.5 Z" fill="currentColor" stroke="none" />
          <path d="M118 70 l3 7.5 7.5 3 -7.5 3 -3 7.5 -3 -7.5 -7.5 -3 7.5 -3 Z" fill="currentColor" stroke="none" />
          <circle cx="176" cy="30" r="4" fill="currentColor" stroke="none" />
          <path d="M20 120 C60 96 96 140 136 118 S200 96 210 112" strokeDasharray="2 12" />
          <path d="M60 60 q14 -18 30 -8" />
        </svg>
        {/* Right cluster — big paper plane + dotted loop trail */}
        <svg
          aria-hidden
          viewBox="0 0 260 170"
          className="pointer-events-none absolute end-4 top-14 h-32 w-auto text-ink sm:end-14 sm:h-44"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 128 C50 146 110 142 148 108" strokeDasharray="2 12" />
          <path d="M148 108 C168 90 160 66 140 70" strokeDasharray="2 12" />
          <path d="M96 42 L238 12 L176 104 Z" fill="#ffffff" />
          <path d="M96 42 L176 104 M238 12 L150 70" />
          <path d="M150 70 L166 124" />
          <path d="M210 128 l3 7.5 7.5 3 -7.5 3 -3 7.5 -3 -7.5 -7.5 -3 7.5 -3 Z" fill="currentColor" stroke="none" />
        </svg>
        {/* Bottom-center plane pair over the card fold */}
        <svg
          aria-hidden
          viewBox="0 0 260 110"
          className="pointer-events-none absolute -bottom-2 start-1/2 h-24 w-auto -translate-x-1/4 text-ink max-sm:start-auto max-sm:end-4 max-sm:translate-x-0 sm:h-28"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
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
        <div className="relative mx-auto flex max-w-6xl items-center justify-between px-5" dir={direction}>
          <Link href="/" aria-label="I Love English" className="inline-flex">
            <Logo />
          </Link>
          <div className="flex items-center gap-4">
            <span className="max-sm:hidden">
              <LanguageSwitcher tone="sun" />
            </span>
            <Link
              href="/"
              className="rounded-md border border-ink/45 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-ink transition hover:bg-ink hover:text-sun"
            >
              {backHome}
            </Link>
          </div>
        </div>
        <div className="relative mx-auto mt-9 max-w-2xl px-5 text-center">
          <h1 className="font-display text-3xl font-bold text-balance text-ink sm:text-4xl">{title}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/70">{description}</p>
        </div>
      </div>

      {/* Form card rides high over the band edge, like the reference login layout.
          `relative z-10` is required: the band is positioned, so it would
          otherwise paint over this non-positioned wrapper. */}
      <div className="relative z-10 mx-auto -mt-24 max-w-6xl px-5 pb-16">
        <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[1fr_340px]" dir={direction}>
          <section className="rounded-xl border border-line bg-white p-7 shadow-[0_24px_60px_-20px_rgba(20,20,20,0.4)] sm:p-9">
            {children}
          </section>

          <aside className="hidden space-y-4 lg:block">
            {bgImage ? (
              <div className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_18px_50px_-24px_rgba(20,20,20,0.25)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bgImage} alt={imageAlt} className="block w-full" />
              </div>
            ) : (
              <MiniPreview locale={locale} />
            )}
            <section className="rounded-xl border border-line bg-white p-6 shadow-[0_18px_50px_-24px_rgba(20,20,20,0.25)]">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">{homeEyebrow}</p>
              <h2 className="mt-2 text-lg font-bold leading-snug text-ink">{homeTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{homeSubtitle}</p>
              <Link
                href="/setup/profile"
                className="mt-5 inline-flex rounded-md bg-sun px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-sun-deep"
              >
                {locale === "en" ? "Try it for free" : locale === "fr" ? "Essayer gratuitement" : "جرّبه مجاناً"}
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
