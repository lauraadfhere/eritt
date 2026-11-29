"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LocaleSwitcher from "./LocaleSwitcher";
import Logo from "./Logo";

export default function SiteHeader() {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const learnItems = [
    t("learn.online"),
    t("learn.full"),
    t("learn.private"),
    t("learn.teachers"),
    t("learn.global"),
  ];

  const links = [
    { href: "#", label: t("adults") },
    { href: "#", label: t("teens") },
    { href: "#", label: t("corporate") },
    { href: "#", label: t("certifications") },
    { href: "#", label: t("locations") },
    { href: "#", label: t("franchising") },
    { href: "#", label: t("resources") },
  ] as const;

  return (
    <header className="sticky top-0 z-30 w-full sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl overflow-hidden bg-header text-white">
      <div className="flex h-16 w-full items-center gap-3 px-4 sm:gap-6 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center" onClick={() => setOpen(false)}>
          <Logo className="h-10 w-auto sm:h-12" />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex">
          <div className="group relative">
            <button
              type="button"
              aria-haspopup="menu"
              className="flex items-center gap-1 relative whitespace-nowrap rounded-md px-2 py-2 font-links text-[0.9rem] font-semibold text-white transition after:absolute after:inset-x-2 after:-bottom-0.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-teal after:transition-transform hover:bg-white/[0.07] hover:after:scale-x-100"
            >
              {t("learn.title")}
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
            </button>
            <div className="invisible absolute start-0 top-full z-40 mt-2 w-56 rounded-xl bg-white py-2 text-start text-sm text-foreground opacity-0 shadow-xl shadow-black/30 ring-1 ring-black/5 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <span
                aria-hidden
                className="absolute -top-1.5 start-6 h-3 w-3 rotate-45 rounded-[2px] bg-white"
              />
              {learnItems.map((item) => (
                <Link key={item} href="#" className="block px-4 py-2 font-links hover:bg-panel">
                  {item}
                </Link>
              ))}
            </div>
          </div>
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="relative whitespace-nowrap rounded-md px-2 py-2 font-links text-[0.9rem] font-semibold text-white transition after:absolute after:inset-x-2 after:-bottom-0.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-teal after:transition-transform hover:bg-white/[0.07] hover:after:scale-x-100"
            >
              {l.label}
            </Link>
          ))}
        </nav>
 
        <div className="ms-auto flex items-center gap-2">
          <button
            type="button"
            aria-label={t("search")}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(true)}
            className="hidden h-9 w-9 items-center justify-center rounded-sm text-white transition hover:bg-white/10 sm:flex"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
          <Link
            href="/login"
            className="hidden whitespace-nowrap rounded-full border border-white/45 px-4 py-1.5 font-sans text-sm font-semibold text-white transition hover:bg-white/10 sm:inline-flex"
          >
            {t("login")}
          </Link>
          <Link
            href="/register"
            className="hidden whitespace-nowrap rounded-full bg-white px-4 py-1.5 font-sans text-sm font-bold text-header transition hover:bg-white/90 sm:inline-flex"
          >
            {t("register")}
          </Link>
          <LocaleSwitcher variant="icon" />
          <button
            type="button"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-sm text-white transition hover:bg-white/10 xl:hidden"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("searchLabel")}
          onKeyDown={(e) => {
            if (e.key === "Escape") setSearchOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-neutral-900/70 px-4 pt-24"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="w-full max-w-xl rounded-3xl bg-white p-5 text-foreground shadow-2xl">
            <div className="flex items-center gap-3 rounded-full border-2 border-primary bg-background px-4 py-2">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0 text-primary"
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
                autoFocus
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchLabel")}
                className="w-full bg-transparent py-1.5 text-base text-foreground outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={t("closeSearch")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-line hover:text-foreground"
              >
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {open && (
        <nav
          id="mobile-menu"
          aria-label={t("menu")}
          className="border-t border-white/10 bg-header px-5 pb-5 pt-2 xl:hidden"
        >
          <div className="border-b border-white/10 pb-2">
            <p className="px-3 pt-2 text-xs font-bold uppercase tracking-widest text-white/60">
              {t("learn.title")}
            </p>
            {learnItems.map((item) => (
              <Link
                key={item}
                href="#"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 font-links text-sm text-white/80 hover:text-white"
              >
                {item}
              </Link>
            ))}
          </div>
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-3 font-links text-base font-medium text-white/90 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-full border border-white/45 px-5 py-3 text-center text-sm font-semibold text-white"
            >
              {t("login")}
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="rounded-full bg-white px-5 py-3 text-center text-sm font-bold text-header"
            >
              {t("register")}
            </Link>
          </div>
        </nav>
      )}
      </div>
    </header>
  );
}
