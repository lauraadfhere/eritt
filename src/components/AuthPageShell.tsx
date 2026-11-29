import type { ReactNode } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import Logo from "@/components/Logo";

type AuthPageShellProps = {
  title: string;
  description: string;
  backHome: string;
  homeEyebrow: string;
  homeTitle: string;
  homeSubtitle: string;
  imageAlt: string;
  locale: string;
  children: ReactNode;
};

export function AuthPageShell({
  title,
  description,
  backHome,
  homeEyebrow,
  homeTitle,
  homeSubtitle,
  imageAlt,
  locale,
  children,
}: AuthPageShellProps) {
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <div
      className="fixed inset-0 z-50 grid overflow-y-auto bg-[#F7F8F6] lg:grid-cols-2"
      dir="ltr"
    >
      <section
        className="flex min-h-screen flex-col px-6 py-5 sm:px-12 sm:py-8 lg:px-16"
        dir={direction}
      >
        <header className="flex items-center justify-between gap-4">
          <Link href="/" aria-label={homeTitle} className="inline-flex">
            <span className="inline-flex rounded-xl bg-[#102720] p-2.5">
              <Logo className="h-11 w-auto brightness-110 contrast-125" />
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="inline-flex rounded-full bg-[#102720]">
              <LocaleSwitcher variant="icon" />
            </span>
            <Link
              href="/"
              className="text-sm font-semibold text-primary-dark underline decoration-primary/30 underline-offset-4 transition hover:decoration-primary"
            >
              {backHome}
            </Link>
          </div>
        </header>

        <div className="flex flex-1 items-center py-10">
          <div className="mx-auto w-full max-w-md">
            <h1 className="font-display text-3xl font-bold text-primary-dark sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              {description}
            </p>
            {children}
          </div>
        </div>

        <p className="text-xs text-muted">{homeEyebrow}</p>
      </section>

      <section className="relative min-h-[45vh] overflow-hidden bg-primary-dark text-white lg:min-h-screen">
        <Image
          src="/images/hero-classroom.webp"
          alt={imageAlt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#102720]/25" />
        <div
          className="absolute inset-x-0 bottom-0 bg-[#102720]/90 p-6 sm:p-10 lg:p-14"
          dir={direction}
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C3F0CF]">
            {homeEyebrow}
          </p>
          <h2 className="mt-3 max-w-lg font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {homeTitle}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            {homeSubtitle}
          </p>
        </div>
      </section>
    </div>
  );
}
