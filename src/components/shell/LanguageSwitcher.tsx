"use client";

import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const labels: Record<string, string> = { ar: "العربية", fr: "Français", en: "English" };

const toneClasses: Record<"dark" | "light" | "sun", { button: string; item: string; active: string }> = {
  dark: {
    button: "text-ink hover:bg-ink/10",
    item: "text-ink hover:bg-sun-soft",
    active: "font-bold text-ink",
  },
  light: {
    button: "text-text hover:bg-panel",
    item: "text-text hover:bg-panel",
    active: "font-bold text-text",
  },
  sun: {
    // Rendered on the brand-red chrome — ink var flips to white there.
    button: "text-ink/80 hover:bg-ink/10 hover:text-ink",
    item: "text-text hover:bg-panel",
    active: "font-bold text-text",
  },
};

function Switcher({ tone }: { tone: "dark" | "light" | "sun" }) {
  const locale = useLocale();
  const pathname = usePathname();
  const query = useSearchParams()?.toString() ?? "";
  const href = query ? `${pathname}?${query}` : pathname;
  const classes = toneClasses[tone];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Language"
        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-semibold transition ${classes.button}`}
      >
        <Globe className="size-4" aria-hidden />
        <span lang={locale}>{labels[locale] ?? locale}</span>
        <svg viewBox="0 0 10 7" className={`size-2 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden fill="currentColor"><path d="M1 1.5 5 6 9 1.5Z" /></svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Language"
          className="absolute end-0 top-full z-50 mt-1 min-w-36 overflow-hidden rounded-md border border-line bg-white py-1 shadow-[0_12px_30px_-10px_rgba(20,20,20,0.3)]"
        >
          {routing.locales.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <Link
                href={href}
                locale={l}
                lang={l}
                className={`flex items-center justify-between gap-3 px-3.5 py-2 text-[13px] ${
                  l === locale ? classes.active : classes.item
                }`}
              >
                {labels[l]}
                {l === locale && <Check className="size-3.5" aria-hidden />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LanguageSwitcher({ tone = "dark" }: { tone?: "dark" | "light" | "sun" }) {
  return (
    <Suspense fallback={<span className="inline-block h-8 w-24" aria-hidden />}>
      <Switcher tone={tone} />
    </Suspense>
  );
}
