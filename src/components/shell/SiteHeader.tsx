"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { BookOpenCheck, ChevronRight, CircleHelp, GraduationCap, Milestone, Search, UserRound, X, type LucideIcon } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import Logo from "@/components/Logo";
import { Avatar } from "@/components/Avatar";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { PUBLIC_NAV, LEARNER_SHELL_ROUTES } from "./nav";
import { pick, type Localized } from "@/lib/content/types";
import { logoutAction } from "@/lib/auth/actions";

// Navlinks are text-only; Help alone carries an icon so it stands out.
const NAV_ICONS: Record<string, LucideIcon> = {
  "/help": CircleHelp,
};
// Animated burger: three thick bars (staggered last bar) that morph into an X.
// The morph runs on inline transform/opacity so no utility classes fight.
const Burger = ({ open }: { open: boolean }) => (
  <span className="relative block size-7" aria-hidden>
    <span
      className="absolute start-0 top-[5px] h-[3px] w-7 rounded-full bg-current transition-all duration-200 ease-out"
      style={{ transform: open ? "translateY(7px) rotate(45deg)" : "none" }}
    />
    <span
      className="absolute start-0 top-[12px] h-[3px] w-7 rounded-full bg-current transition-all duration-200 ease-out"
      style={{ opacity: open ? 0 : 1, transform: open ? "translateX(8px)" : "none" }}
    />
    <span
      className="absolute start-0 top-[19px] h-[3px] w-[18px] rounded-full bg-current transition-all duration-200 ease-out"
      style={open ? { width: "1.75rem", transform: "translateY(-7px) rotate(-45deg)" } : undefined}
    />
  </span>
);

// Clean filled triangle for dropdown indicators (rotates when open).
const Tri = ({ open, className = "size-2" }: { open?: boolean; className?: string }) => (
  <svg viewBox="0 0 10 7" className={`${className} transition-transform ${open ? "rotate-180" : ""}`} aria-hidden fill="currentColor">
    <path d="M1 1.5 5 6 9 1.5Z" />
  </svg>
);

const NavIcon = ({ href, className = "size-4" }: { href: string; className?: string }) => {
  const Icon = NAV_ICONS[href];
  return Icon ? <Icon className={`${className} shrink-0`} aria-hidden /> : null;
};

export type HeaderUser = {
  name: string;
  avatarFileId: string | null;
  roleLabel: string;
  home: string;
  unread: number;
  areas: { href: string; label: string }[];
};

const copy = {
  signIn: { ar: "تسجيل الدخول", en: "Log in", fr: "Connexion" },
  register: { ar: "ابدأ مجاناً", en: "Start free", fr: "Commencer" },
  signOut: { ar: "خروج", en: "Sign out", fr: "Déconnexion" },
  search: { ar: "ابحث في الدروس…", en: "Search lessons…", fr: "Rechercher des leçons…" },
  searchBtn: { ar: "بحث", en: "Search", fr: "Rechercher" },
  menuOpen: { ar: "فتح القائمة", en: "Open menu", fr: "Ouvrir le menu" },
  menuClose: { ar: "إغلاق القائمة", en: "Close menu", fr: "Fermer le menu" },
  nav: { ar: "التنقل الرئيسي", en: "Main navigation", fr: "Navigation principale" },
  notifications: { ar: "الإشعارات", en: "Notifications", fr: "Notifications" },
  verify: { ar: "تحقق من شهادة", en: "Verify a certificate", fr: "Vérifier un certificat" },
  searchHint: { ar: "اكتب اسم درس أو موضوعاً أو كلمة ثم اضغط Enter", en: "Type a lesson, topic or word, then press Enter", fr: "Tapez une leçon, un sujet ou un mot, puis Entrée" },
};

export function SiteHeader({ user }: { user: HeaderUser | null }) {
  const locale = useLocale();
  const t = (v: (typeof copy)[keyof typeof copy]) => pick(locale, v);
  const pathname = usePathname();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  // Anchored position for the Lessons menu — it must be `fixed` because the nav
  // uses overflow-x-auto, which clips any absolutely positioned dropdown.
  const [lessonsMenu, setLessonsMenu] = useState<{ top: number; left?: number; right?: number } | null>(null);
  const ref = useRef<HTMLElement>(null);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
    setSearchOpen(false);
    setUserMenuOpen(false);
    setLessonsMenu(null);
  }
  useEffect(() => {
    if (!lessonsMenu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLessonsMenu(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lessonsMenu]);
  useEffect(() => {
    if (!userMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setUserMenuOpen(false);
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [userMenuOpen]);
  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const navLink = (item: { href: string; label: Localized }, mobile = false) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={isActive(item.href) ? "page" : undefined}
      className={
        mobile
          ? `group/link flex items-center gap-3 rounded-xl px-4 py-3.5 font-sans text-[16px] font-semibold transition ${
              isActive(item.href) ? "bg-sun/60 font-bold text-ink" : "text-ink/80 hover:bg-panel hover:text-ink"
            }`
          : `inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-2 font-sans text-[15px] font-semibold underline decoration-[3px] underline-offset-[7px] transition ${
              isActive(item.href)
                ? "font-bold text-ink decoration-link"
                : "text-ink/70 decoration-transparent hover:text-ink hover:decoration-link"
            }`
      }
    >
      <NavIcon href={item.href} className={mobile ? "size-[18px]" : "size-4"} />
      {pick(locale, item.label)}
      {mobile && <ChevronRight className="ms-auto size-4 text-ink/35 transition group-hover/link:translate-x-0.5 rtl:-scale-x-100" aria-hidden />}
    </Link>
  );

  // Menu items shared by the desktop profile dropdown and the mobile drawer.
  const accountLinks = user
    ? [
        ...user.areas.map((a) => ({ href: a.href, label: a.label, badge: 0 })),
        { href: user.home, label: user.roleLabel, badge: 0 },
        { href: "/notifications", label: t(copy.notifications), badge: user.unread },
        { href: "/profile", label: pick(locale, { ar: "الملف الشخصي", en: "Profile", fr: "Profil" }), badge: 0 },
      ].filter((l, i, arr) => arr.findIndex((x) => x.href === l.href) === i)
    : [];
  const signOutForm = (
    <form action={logoutAction}>
      <input type="hidden" name="locale" value={locale} />
      <button
        type="submit"
        className="flex w-full items-center rounded-md px-3 py-2.5 text-start text-[14px] font-semibold text-ink transition hover:bg-ink/5"
      >
        {t(copy.signOut)}
      </button>
    </form>
  );

  const account = user ? (
    <>
      {/* Desktop: profile chip + triangle dropdown on grey */}
      <div className="relative max-lg:hidden">
        <button
          type="button"
          aria-expanded={userMenuOpen}
          aria-haspopup="menu"
          aria-label={user.name}
          onClick={() => setUserMenuOpen((v) => !v)}
          className="flex items-center gap-1 rounded-full p-0.5 transition hover:bg-ink/10"
        >
          <Avatar name={user.name} fileId={user.avatarFileId} size="sm" className="ring-ink/15" />
          <Tri open={userMenuOpen} />
        </button>
        {userMenuOpen && (
          <div role="menu" className="absolute end-0 top-full z-50 mt-1.5 w-60 overflow-hidden rounded-lg border border-line bg-white py-1.5 text-[14px] text-ink shadow-[0_14px_34px_-12px_rgba(20,20,20,0.4)]">
            <p className="truncate px-3.5 pb-2 pt-1.5 text-[12px] font-medium text-muted">{user.name} · {user.roleLabel}</p>
            <hr className="border-line" />
            {accountLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                role="menuitem"
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 font-medium transition hover:bg-ink/5"
              >
                {l.label}
                {l.badge > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[11px] leading-5 font-bold text-sun">{l.badge}</span>}
              </Link>
            ))}
            <hr className="my-1 border-line" />
            {signOutForm}
          </div>
        )}
      </div>
      {/* Mobile drawer content */}
      <div className="flex flex-col lg:hidden">
        {accountLinks.map((l) => (
          <Link key={l.href} href={l.href} className="flex items-center justify-between border-b border-ink/10 py-3 font-medium text-ink/80 last:border-b-0">
            {l.label}
            {l.badge > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[11px] leading-5 font-bold text-sun">{l.badge}</span>}
          </Link>
        ))}
        <form action={logoutAction}>
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" className="mt-2 min-h-11 w-full rounded-md border border-ink/40 px-3 text-[14px] font-semibold text-ink transition hover:bg-ink hover:text-sun">
            {t(copy.signOut)}
          </button>
        </form>
      </div>
    </>
  ) : (
    <>
      <Link href="/login" className="flex items-center px-3 py-2 font-semibold text-ink hover:underline max-md:px-0">
        {t(copy.signIn)}
      </Link>
      <div className="flex items-center px-1 max-md:px-0">
        <Link href="/setup/profile" className="group flex items-center px-2 py-1.5 max-md:min-h-11 max-md:w-full max-md:justify-center">
          <span className="relative font-display text-[17px] font-bold text-ink transition group-hover:text-link">
            {t(copy.register)}
            {/* hand-drawn wavy underline */}
            <svg aria-hidden viewBox="0 0 76 8" preserveAspectRatio="none" className="absolute -bottom-1 start-0 h-[7px] w-full text-link">
              <path d="M1 5 Q 10.5 1, 19.5 5 T 38 5 T 56.5 5 T 75 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </span>
        </Link>
      </div>
    </>
  );

  const searchForm = (id: string, mobile = false) => (
    <form action={`/${locale}/lessons`} role="search" className={mobile ? "flex h-11" : "flex h-[34px]"}>
      <label className="sr-only" htmlFor={id}>
        {t(copy.search)}
      </label>
      <input
        id={id}
        name="q"
        type="search"
        autoFocus={!mobile}
        placeholder={t(copy.search)}
        className={`min-w-0 rounded-s-md border border-ink/25 bg-white px-2.5 text-[13px] text-ink outline-none placeholder:text-ink/45 focus:border-ink ${mobile ? "flex-1 text-[15px]" : "w-[190px]"}`}
      />
      <button type="submit" className={`grid place-items-center rounded-e-md bg-ink text-sun hover:bg-[#2a2a2a] ${mobile ? "w-11" : "w-[36px]"}`} aria-label={t(copy.searchBtn)}>
        <Search className="size-4" aria-hidden />
      </button>
    </form>
  );

  // Signed-in learner pages replace site chrome with the collapsible sidebar.
  // Immersive mode: a started course unit renders its own in-page header.
  if (pathname.startsWith("/course/")) return null;
  // The parent space renders its own top-nav shell (ParentShell) — not the site header.
  if (user && (pathname === "/parent" || pathname.startsWith("/parent/"))) return null;
  if (user && LEARNER_SHELL_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`))) return null;

  return (
    <header
      ref={ref}
      className={`sticky top-0 z-[60] bg-sun text-ink transition-shadow duration-200 ${
        scrolled ? "shadow-[0_2px_14px_rgba(20,20,20,0.22)]" : ""
      }`}
    >
      {/* Mobile bar */}
      <div className="grid min-h-[52px] grid-cols-[52px_1fr_52px] items-stretch lg:hidden">
        <button
          type="button"
          className="flex touch-manipulation items-center justify-center border-e border-ink/15 transition hover:bg-ink/5"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? t(copy.menuClose) : t(copy.menuOpen)}
          onClick={() => setOpen((v) => !v)}
        >
          <Burger open={open} />
        </button>
        <Link href="/" className="flex items-center justify-center px-1" aria-label="I Love English">
          <Logo />
        </Link>
        {user ? (
          <Link href={user.home} className="flex items-center justify-center border-s border-ink/15 transition hover:bg-ink/5" aria-label={user.name}>
            <UserRound className="size-6" aria-hidden />
          </Link>
        ) : (
          <Link href="/login" className="flex items-center justify-center border-s border-ink/15 px-2" aria-label={t(copy.signIn)}>
            <span className="rounded-md bg-ink px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-sun">
              {t(copy.signIn)}
            </span>
          </Link>
        )}
      </div>

      {/* Desktop row — logo, centered nav links, actions */}
      <div className="mx-auto hidden max-w-[1240px] grid-cols-[auto_1fr_auto] items-center gap-2 px-4 py-2.5 lg:grid">
        <Link href="/" className="flex items-center py-1 pe-4" aria-label="I Love English">
          <Logo />
        </Link>
        <nav aria-label={t(copy.nav)} className="flex min-w-0 flex-nowrap items-center gap-x-0.5 overflow-x-auto whitespace-nowrap text-[13.5px] [scrollbar-width:none] [&>*:first-child]:ms-auto [&>*:last-child]:me-auto">
          {PUBLIC_NAV.map((item) => {
            if (item.href === "/lessons") {
              return (
                <div
                  key={item.href}
                  className="shrink-0"
                  onMouseEnter={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const start = locale === "ar" ? window.innerWidth - r.right : r.left;
                    setLessonsMenu({ top: r.bottom, ...(locale === "ar" ? { right: start } : { left: start }) });
                  }}
                  onMouseLeave={() => setLessonsMenu(null)}
                  onFocusCapture={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const start = locale === "ar" ? window.innerWidth - r.right : r.left;
                    setLessonsMenu({ top: r.bottom, ...(locale === "ar" ? { right: start } : { left: start }) });
                  }}
                  onBlurCapture={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setLessonsMenu(null);
                  }}
                >
                  <Link
                    href="/lessons"
                    aria-expanded={Boolean(lessonsMenu)}
                    aria-haspopup="menu"
                    aria-current={isActive("/lessons") ? "page" : undefined}
                    className={`flex items-center gap-1 whitespace-nowrap px-3 py-2 font-sans text-[15px] font-semibold underline decoration-[3px] underline-offset-[7px] transition ${
                      isActive("/lessons")
                        ? "font-bold text-ink decoration-link"
                        : "text-ink/70 decoration-transparent hover:text-ink hover:decoration-link"
                    }`}
                  >
                    {pick(locale, item.label)}
                    <Tri open={Boolean(lessonsMenu)} />
                  </Link>
                  {lessonsMenu && (
                  // pt-1.5 is an invisible hover bridge so the pointer never
                  // leaves the group between the trigger and the card.
                  <div className="fixed z-[70] pt-1.5" style={{ top: lessonsMenu.top, left: lessonsMenu.left, right: lessonsMenu.right }} role="menu">
                    <div className="drop-in w-[360px] overflow-hidden rounded-2xl border border-line bg-white text-[14px] text-ink shadow-[0_24px_56px_-16px_rgba(20,20,20,0.45)]">
                      <div className="h-1 bg-sun" aria-hidden />
                      <div className="space-y-0.5 p-2">
                        {[
                          {
                            href: "/lessons",
                            icon: <BookOpenCheck className="size-[18px]" aria-hidden />,
                            label: pick(locale, { ar: "كل الدروس", en: "All lessons", fr: "Toutes les leçons" }),
                            desc: pick(locale, { ar: "تصفّح مكتبة الدروس القصيرة", en: "Browse the short-lesson library", fr: "Parcourir la bibliothèque" }),
                          },
                          {
                            href: "/course",
                            icon: <GraduationCap className="size-[18px]" aria-hidden />,
                            label: pick(locale, { ar: "المنهج الكامل", en: "Full course", fr: "Cours complet" }),
                            desc: pick(locale, { ar: "١٠ وحدات A1–A2 مع مفردات ومهام", en: "10 A1–A2 units with vocab & tasks", fr: "10 unités A1–A2, vocabulaire et tâches" }),
                          },
                          {
                            href: "/path",
                            icon: <Milestone className="size-[18px]" aria-hidden />,
                            label: pick(locale, { ar: "مسارات التعلّم", en: "Learning paths", fr: "Parcours" }),
                            desc: pick(locale, { ar: "دروس مرتّبة تبادرياً نحو هدفك", en: "Sequenced lessons toward your goal", fr: "Leçons ordonnées vers votre objectif" }),
                          },
                        ].map((l) => (
                          <Link key={l.href} href={l.href} className="group/item flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-sun-soft/70">
                            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-sun text-ink shadow-[0_4px_10px_-4px_rgba(20,20,20,0.45)]">
                              {l.icon}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-bold leading-tight">{l.label}</span>
                              <span className="block text-[12px] leading-snug text-muted">{l.desc}</span>
                            </span>
                            <ChevronRight className="size-4 shrink-0 text-ink/20 transition group-hover/item:text-ink group-hover/item:ltr:translate-x-0.5 group-hover/item:rtl:-translate-x-0.5 rtl:-scale-x-100" aria-hidden />
                          </Link>
                        ))}
                      </div>
                      <div className="border-t border-line/70 bg-panel/50 px-4 pb-3.5 pt-3">
                        <p className="pb-2 text-[11px] font-bold uppercase tracking-widest text-muted">
                          {pick(locale, { ar: "حسب المستوى", en: "Browse by level", fr: "Par niveau" })}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {["A1", "A2", "B1", "B2"].map((l) => (
                            <Link key={l} href={`/lessons?level=${l}`} className="rounded-full border border-line bg-white px-3.5 py-1 text-[12px] font-bold transition hover:border-ink hover:bg-sun">
                              {l}
                            </Link>
                          ))}
                        </div>
                      </div>
                      <Link
                        href="/level-test"
                        className="group/cta flex items-center justify-center gap-1.5 bg-ink py-3 text-[13px] font-bold text-sun transition hover:bg-[#2a2a2a]"
                      >
                        {pick(locale, { ar: "لست متأكداً من مستواك؟ خذ اختبار المستوى", en: "Not sure of your level? Take the level test", fr: "Niveau incertain ? Faites le test" })}
                        <ChevronRight className="size-3.5 transition group-hover/cta:ltr:translate-x-0.5 group-hover/cta:rtl:-translate-x-0.5 rtl:-scale-x-100" aria-hidden />
                      </Link>
                    </div>
                  </div>
                  )}
                </div>
              );
            }
            return navLink(item);
          })}
        </nav>
        <div className="flex items-center gap-1 text-[14px]">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t(copy.searchBtn)}
            className="grid size-9 place-items-center rounded-md text-ink/80 transition hover:text-ink"
          >
            <Search className="size-[18px]" aria-hidden />
          </button>
          <div className="px-2">
            <LanguageSwitcher tone="sun" />
          </div>
          {user && <NotificationCenter initialUnread={user.unread} />}
          {account}
        </div>
      </div>

      {/* Full-page search — one strong squared form on a dark scrim */}
      {searchOpen && (
        <div className="fixed inset-0 z-[80] flex flex-col bg-ink/95" role="dialog" aria-modal="true" aria-label={t(copy.search)}>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={t(copy.menuClose)}
            className="absolute end-5 top-5 grid size-11 place-items-center text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <X className="size-6" aria-hidden />
          </button>
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6">
            <form action={`/${locale}/lessons`} role="search" className="flex border-b-4 border-sun" onSubmit={() => setSearchOpen(false)}>
              <label className="sr-only" htmlFor="page-search">
                {t(copy.search)}
              </label>
              <input
                id="page-search"
                name="q"
                type="search"
                autoFocus
                autoComplete="off"
                placeholder={t(copy.search)}
                className="h-16 min-w-0 flex-1 border-0 bg-transparent text-2xl font-semibold text-white outline-none placeholder:text-white/40 sm:h-20 sm:text-3xl"
              />
              <button type="submit" className="grid w-16 place-items-center bg-sun text-ink transition hover:bg-sun-deep sm:w-20" aria-label={t(copy.searchBtn)}>
                <Search className="size-6" aria-hidden />
              </button>
            </form>
            <p className="mt-4 text-sm text-white/55">
              {t(copy.searchHint)}
            </p>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 top-[52px] z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label={t(copy.nav)}>
          <div className="scrim-in absolute inset-0 bg-ink/50" aria-hidden onClick={() => setOpen(false)} />
          <div
            id={menuId}
            className="menu-panel-in absolute inset-y-0 start-0 flex w-[min(330px,86vw)] flex-col overflow-hidden bg-white text-ink shadow-[8px_0_40px_-10px_rgba(0,0,0,0.4)] rtl:shadow-[-8px_0_40px_-10px_rgba(0,0,0,0.4)]"
          >
            <div className="flex-1 overflow-y-auto">
              <nav aria-label={t(copy.nav)} className="flex flex-col gap-1 px-3 py-3">
                {PUBLIC_NAV.map((item) => navLink(item, true))}
              </nav>
              <div className="border-t border-line px-4 py-4">{searchForm("mobile-search", true)}</div>
              <div className="flex items-center justify-between border-t border-line px-4 py-4">
                <span className="text-[13px] font-semibold text-muted">{pick(locale, { ar: "اللغة", en: "Language", fr: "Langue" })}</span>
                <LanguageSwitcher tone="dark" />
              </div>
            </div>
            <div className="shrink-0 border-t border-line bg-panel/60 p-4">
              {user ? (
                <div className="flex flex-col text-[15px]">{account}</div>
              ) : (
                <div className="grid gap-2.5">
                  <Link
                    href="/setup/profile"
                    className="grid min-h-12 place-items-center rounded-xl bg-ink font-sans text-[15px] font-bold text-sun shadow-[0_10px_24px_-10px_rgba(20,20,20,0.5)] transition hover:bg-[#2a2a2a]"
                  >
                    {t(copy.register)}
                  </Link>
                  <Link
                    href="/login"
                    className="grid min-h-12 place-items-center rounded-xl border-2 border-ink font-sans text-[15px] font-bold text-ink transition hover:bg-ink hover:text-sun"
                  >
                    {t(copy.signIn)}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
