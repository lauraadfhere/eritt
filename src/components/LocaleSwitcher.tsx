"use client";

import { Suspense } from "react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { localeNames } from "@/i18n/locales";

type LocaleSwitcherProps = {
  variant?: "box" | "icon";
};

export default function LocaleSwitcher(props: LocaleSwitcherProps) {
  const variant = props.variant ?? "box";

  return (
    <Suspense
      fallback={
        <span
          aria-hidden
          className={
            variant === "box"
              ? "h-8 min-w-28 animate-pulse rounded-sm bg-white/10"
              : "h-9 w-9 animate-pulse rounded-full bg-white/10"
          }
        />
      }
    >
      <LocaleSwitcherContent variant={variant} />
    </Suspense>
  );
}

function LocaleSwitcherContent({ variant }: Required<LocaleSwitcherProps>) {
  const t = useTranslations("LocaleSwitcher");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (nextLocale: Locale) => {
    setOpen(false);
    setQuery("");
    if (nextLocale === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  };

  const matches = routing.locales.filter((code) =>
    localeNames[code].toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={t("label")}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={isPending}
        onClick={() => setOpen((value) => !value)}
        className={
          variant === "box"
            ? "flex h-8 min-w-28 items-center justify-between gap-2 rounded-sm border border-white/50 bg-white/5 px-3 text-xs font-medium text-white transition hover:bg-white/15 disabled:opacity-60"
            : "flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white disabled:opacity-60"
        }
      >
        {variant === "box" ? (
          <>
            {localeNames[locale as Locale]}
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="h-3 w-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </>
        ) : (
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z" />
          </svg>
        )}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t("label")}
          className="absolute end-0 top-10 z-50 w-52 overflow-hidden rounded-md border border-line bg-white text-start text-foreground shadow-xl"
        >
          {variant === "box" && (
            <label className="flex items-center gap-2 border-b border-line px-3 py-2.5 text-muted focus-within:text-primary">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("search")}
                aria-label={t("search")}
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
              />
            </label>
          )}

          <ul className="max-h-60 overflow-y-auto py-1.5">
            {matches.length === 0 && (
              <li className="px-4 py-2 text-sm text-muted">{t("noResults")}</li>
            )}
            {matches.map((code) => {
              const selected = code === locale;
              return (
                <li key={code} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => choose(code)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-sm transition hover:bg-primary/10 ${
                      selected ? "font-bold text-primary" : "font-medium"
                    }`}
                  >
                    {localeNames[code]}
                    {selected && (
                      <span aria-hidden className="text-green">
                        ✓
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
