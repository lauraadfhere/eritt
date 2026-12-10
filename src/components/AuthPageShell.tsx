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
  /** Kept for call-site compatibility; the sun panel replaced the image side. */
  bgImage?: string;
  children: ReactNode;
};

// Same ink-splat shape the hero's rotating word lands on — scattered here as
// decorative bubbles on the sun panel.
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

export function AuthPageShell({
  title,
  description,
  backHome,
  homeEyebrow,
  homeTitle,
  homeSubtitle,
  locale,
  children,
}: AuthPageShellProps) {
  const direction = locale === "ar" ? "rtl" : "ltr";
  const freeCta = locale === "en" ? "Try it for free" : locale === "fr" ? "Essayer gratuitement" : "جرّبه مجاناً";

  return (
    // Fixed overlay: auth pages hide the site header/footer entirely.
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-white" dir={direction}>
      <div className="grid min-h-full lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left — strong form column, like the reference sign-in card */}
        <div className="flex min-h-full flex-col">
          <header className="flex items-center justify-between gap-4 px-6 py-5 sm:px-10">
            <Link href="/" aria-label="I Love English" className="inline-flex">
              <Logo />
            </Link>
            <div className="flex items-center gap-4">
              <span className="max-sm:hidden">
                <LanguageSwitcher tone="light" />
              </span>
              <Link
                href="/"
                className="rounded-sm border border-ink/30 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-ink transition hover:bg-ink hover:text-sun"
              >
                {backHome}
              </Link>
            </div>
          </header>
          <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-4">
            <section className="w-full max-w-md">
              <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
              <div className="mt-7">{children}</div>
            </section>
          </main>
        </div>

        {/* Right — sun panel dressed with the hero's ink-splash bubbles */}
        <aside className="relative hidden overflow-hidden bg-sun lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12">
          {/* Scattered splats — echo the hero word splash */}
          <InkSplash className="absolute -start-8 top-10 w-44 -rotate-6 text-ink/15" />
          <InkSplash className="absolute end-10 top-24 w-24 rotate-12 text-ink/20" />
          <InkSplash className="absolute start-16 bottom-20 w-28 rotate-[160deg] text-ink/15" />
          <InkSplash className="absolute -end-6 bottom-32 w-40 -rotate-12 text-ink/10" />
          {/* Dotted squiggle + sparkles, ink on sun */}
          <svg
            aria-hidden
            viewBox="0 0 220 160"
            className="pointer-events-none absolute start-8 top-1/3 h-28 w-auto text-ink/70"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 120 C60 96 96 140 136 118 S200 96 210 112" strokeDasharray="2 12" />
            <path d="M42 22 l4.5 11 11 4.5 -11 4.5 -4.5 11 -4.5 -11 -11 -4.5 11 -4.5 Z" fill="currentColor" stroke="none" />
          </svg>
          <svg
            aria-hidden
            viewBox="0 0 260 170"
            className="pointer-events-none absolute end-8 top-10 h-32 w-auto text-ink/70"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 128 C50 146 110 142 148 108" strokeDasharray="2 12" />
            <path d="M96 42 L238 12 L176 104 Z" fill="#ffffff" stroke="currentColor" />
            <path d="M96 42 L176 104 M238 12 L150 70" />
          </svg>

          <div className="relative max-w-sm text-center">
            <p className="inline-flex items-center rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-sun">
              {homeEyebrow}
            </p>
            <h2 className="mt-5 font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">{homeTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">{homeSubtitle}</p>
            {/* Splash CTA — the ink bubble itself is the button */}
            <Link href="/setup/profile" className="group relative mt-8 inline-block">
              <InkSplash className="absolute inset-[-18%_-14%] h-[136%] w-[128%] text-ink transition-transform duration-300 group-hover:scale-[1.04]" />
              <span className="relative px-10 py-3 font-display text-base font-bold text-sun">{freeCta}</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
