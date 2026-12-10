import type { ReactNode } from "react";
import { Search } from "lucide-react";

// The signature yellow band used under the chrome on interior pages.
// Diagonal strokes echo the old UMPT geometric art, drawn in a deeper sun tone.
export function HeroArt() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <g fill="none" strokeLinecap="round">
        <path d="M-40 230 L230 -40" stroke="#e6c100" strokeWidth="70" />
        <path d="M120 230 L330 20 L540 230" stroke="#d4b200" strokeWidth="46" />
        <path d="M430 -60 L640 150 L850 -60" stroke="#c9a800" strokeWidth="58" />
        <path d="M760 240 L980 20 L1200 240" stroke="#e6c100" strokeWidth="64" />
        <path d="M1010 -40 L1260 210" stroke="#bda000" strokeWidth="40" />
        <path d="M600 260 L820 40" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="6" />
        <path d="M250 -20 L470 200" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="5" />
      </g>
    </svg>
  );
}

export function HeroBanner({
  title,
  description,
  search,
  children,
  aside,
}: {
  title: string;
  description?: string;
  search?: { action: string; placeholder: string; defaultValue?: string; submit: string };
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden bg-sun text-ink">
      <HeroArt />
      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-5 px-6 py-8 md:min-h-[122px] md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[30px] leading-tight font-medium text-balance md:text-[38px]">{title}</h1>
          {description && <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-pretty text-ink/80">{description}</p>}
          {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
        </div>
        {search && (
          <form action={search.action} role="search" className="flex h-[46px] w-full max-w-md bg-white shadow-[0_2px_10px_rgba(20,20,20,0.18)]">
            <label className="sr-only" htmlFor="hero-search">
              {search.placeholder}
            </label>
            <input
              id="hero-search"
              name="q"
              type="search"
              defaultValue={search.defaultValue}
              placeholder={search.placeholder}
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] text-text outline-none placeholder:text-[#767676]"
            />
            <button type="submit" className="grid w-11 place-items-center bg-ink text-sun hover:bg-[#2a2a2a]" aria-label={search.submit}>
              <Search className="size-5" aria-hidden />
            </button>
          </form>
        )}
        {aside}
      </div>
    </div>
  );
}
