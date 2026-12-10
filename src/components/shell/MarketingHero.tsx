import type { ReactNode } from "react";

// Ink splat — same shape the home hero's rotating word lands on.
export function InkSplash({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 46" preserveAspectRatio="none" fill="currentColor" className={className} aria-hidden>
      <path d="M60 3c14-3 34 0 43 8 8 7 15 12 13 20s-8 10-18 11c-9 1-18 8-30 8s-26-2-34-7C26 39 12 38 8 30 4 23 10 15 20 11 30 7 46 6 60 3Z" />
      <circle cx="13" cy="9" r="3" />
      <circle cx="109" cy="38" r="2.5" />
      <circle cx="112" cy="7" r="2" />
    </svg>
  );
}

// Paper-plane doodle cloned from the home hero.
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

// Splits the title so its last word rides an ink splash, hero-style.
function SplashTitle({ title, className = "" }: { title: string; className?: string }) {
  const cut = title.lastIndexOf(" ");
  const [lead, last] = cut > 0 ? [title.slice(0, cut), title.slice(cut + 1)] : ["", title];
  return (
    <h1 className={`font-display text-balance text-[2rem] font-medium leading-[1.15] tracking-tight text-ink sm:text-[2.6rem] ${className}`}>
      {lead}{" "}
      <span className="relative inline-block">
        <InkSplash className="absolute -inset-y-2 -inset-x-3 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)] text-ink" />
        <span className="relative font-hand text-[1.12em] text-sun">{last}</span>
      </span>
    </h1>
  );
}

// Merged marketing hero: sun band flush under the site header, plane doodle,
// splash title, subtitle, optional chip row and CTA/search area.
export function MarketingHero({
  title,
  subtitle,
  chips,
  children,
  art = true,
}: {
  title: string;
  subtitle?: string;
  chips?: ReactNode;
  children?: ReactNode;
  art?: boolean;
}) {
  return (
    <section className="relative overflow-hidden bg-sun text-ink">
      <InkSplash className="pointer-events-none absolute -start-10 top-8 w-48 -rotate-6 text-ink/10" />
      <InkSplash className="pointer-events-none absolute -end-8 bottom-6 w-56 rotate-[170deg] text-ink/10" />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-10 text-center sm:py-14">
        {art && <PlaneArt />}
        <SplashTitle title={title} className={art ? "mt-4" : ""} />
        {subtitle && (
          <p className="mt-4 max-w-2xl text-pretty text-[0.95rem] leading-relaxed text-ink/75 sm:text-lg">{subtitle}</p>
        )}
        {chips && <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[13px] font-bold">{chips}</div>}
        {children && <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-3">{children}</div>}
      </div>
    </section>
  );
}
