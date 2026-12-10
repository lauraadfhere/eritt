"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Mouse } from "lucide-react";

// Horizontal card rail: scrollbar hidden — hovering reveals edge arrows that
// smooth-scroll, plus a flashing mouse hint as the scroll affordance.
export function UnitScroller({ children, scrollLabel }: { children: ReactNode; scrollLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [canL, setCanL] = useState(false);
  const [canR, setCanR] = useState(true);

  const sync = () => {
    const el = ref.current;
    if (!el) return;
    const used = Math.abs(el.scrollLeft); // direction-agnostic (RTL can be negative)
    setCanL(used > 8);
    setCanR(el.clientWidth + used < el.scrollWidth - 8);
  };
  useEffect(sync, [children]);

  const rtl = () => (typeof document !== "undefined" && document.documentElement.dir === "rtl" ? -1 : 1);
  const nudge = (screenDir: -1 | 1) => ref.current?.scrollBy({ left: screenDir * rtl() * 520, behavior: "smooth" });

  const arrowCls = (show: boolean) =>
    `absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-ink/25 bg-white text-ink shadow-[0_8px_20px_-8px_rgba(20,20,20,0.5)] transition-all duration-200 hover:bg-sun lg:grid ${
      show ? "opacity-100" : "pointer-events-none opacity-0"
    }`;

  return (
    <div className="relative mt-8" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div
        ref={ref}
        onScroll={sync}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-3 [mask-image:linear-gradient(to_right,transparent,black_2.5rem,black_calc(100%-2.5rem),transparent)] sm:scroll-px-8 sm:px-8 lg:px-[max(2rem,calc((100vw-72rem)/2))]"
      >
        {children}
      </div>
      <button type="button" onClick={() => nudge(-1)} aria-label="Scroll left" className={`${arrowCls(hover && canL)} start-4`}>
        <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden />
      </button>
      <button type="button" onClick={() => nudge(1)} aria-label="Scroll right" className={`${arrowCls(hover && canR)} end-4`}>
        <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden />
      </button>
      {/* Flashing mouse hint — only while the pointer rests on the rail */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-6 flex justify-center transition-opacity duration-300 ${hover ? "opacity-100" : "opacity-0"}`}>
        <span className="scroll-hint flex animate-pulse items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-sun shadow-[0_8px_20px_-6px_rgba(20,20,20,0.5)]">
          <Mouse className="size-3.5" aria-hidden />
          {scrollLabel}
        </span>
      </div>
    </div>
  );
}
