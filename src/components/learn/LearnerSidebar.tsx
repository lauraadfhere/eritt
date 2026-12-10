"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Award,
  Bell,
  BookA,
  AudioLines,
  CalendarCheck,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  MessagesSquare,
  MonitorPlay,
  NotebookPen,
  Milestone,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  PenTool,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import Logo from "@/components/Logo";
import { Avatar } from "@/components/Avatar";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { logoutAction } from "@/lib/auth/actions";

const ICONS: Record<string, ReactNode> = {
  "/dashboard": <LayoutDashboard size={20} />,
  "/planner": <CalendarCheck size={20} />,
  "/materials": <MonitorPlay size={20} />,
  "/notes": <NotebookPen size={20} />,
  "/feedback": <MessageSquareText size={20} />,
  "/path": <Milestone size={20} />,
  "/review": <RotateCcw size={20} />,
  "/practice": <ClipboardCheck size={20} />,
  "/ai-practice": <MessagesSquare size={20} />,
  "/simmu": <AudioLines size={20} />,
  "/palaril": <PenLine size={20} />,
  "/vocabulary": <BookA size={20} />,
  "/progress": <TrendingUp size={20} />,
  "/certificates": <Award size={20} />,
  "/subscription": <CreditCard size={20} />,
  "/notifications": <Bell size={20} />,
  "/profile": <UserRound size={20} />,
  "/parent": <Users size={20} />,
  "/teach": <GraduationCap size={20} />,
  "/studio": <PenTool size={20} />,
  "/admin": <ShieldCheck size={20} />,
};

export type SidebarLink = { href: string; label: string; active: boolean };

// Full-height red app sidebar: replaces the site header on learner pages.
// Collapses to a slim icon rail on desktop (never fully disappears); on mobile
// it is an overlay drawer summoned by the floating toggle.
export function LearnerSidebar({
  items,
  areas = [],
  name,
  avatarFileId,
  levelLabel,
  locale,
  unread = 0,
  labels,
  children,
}: {
  items: SidebarLink[];
  areas?: SidebarLink[];
  name: string;
  avatarFileId?: string | null;
  levelLabel: string;
  locale: string;
  unread?: number;
  labels: {
    nav: string;
    spaces: string;
    signOut: string;
    resetPassword: string;
    backToSite: string;
    hideSidebar: string;
    showSidebar: string;
  };
  children: ReactNode;
}) {
  // `open` drives the desktop full/rail modes; `drawer` the mobile overlay.
  // On mobile the drawer always shows labelled items even if the desktop rail
  // was collapsed before resizing.
  const [open, setOpen] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [isLg, setIsLg] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsLg(mq.matches);
      setDrawer(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const rail = !open && isLg;

  const itemCls = (active: boolean, rail: boolean) =>
    `relative flex items-center ${rail ? "justify-center py-3" : "gap-3 px-3.5 py-2"} rounded-lg text-[14px] font-semibold transition ${
      active ? "bg-ink text-sun" : "text-ink/75 hover:bg-white/50 hover:text-ink"
    }`;

  const badge = unread > 0 && (
    <span className="grid min-w-5 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-5 text-white" dir="ltr">
      {unread > 99 ? "99+" : unread}
    </span>
  );

  const renderItems = (list: SidebarLink[], rail: boolean) =>
    list.map((item) => (
      <Link
        key={item.href}
        href={item.href}
        title={rail ? item.label : undefined}
        aria-current={item.active ? "page" : undefined}
        aria-label={rail ? item.label : undefined}
        onClick={() => setDrawer(false)}
        className={itemCls(item.active, rail)}
      >
        <span aria-hidden className="relative shrink-0">
          {ICONS[item.href]}
          {rail && item.href === "/notifications" && unread > 0 && (
            <span className="absolute -end-1 -top-1 size-2.5 rounded-full bg-danger" aria-hidden />
          )}
        </span>
        {!rail && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
        {!rail && item.href === "/notifications" && badge}
      </Link>
    ));

  const toggle = (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-expanded={open}
      aria-label={open ? labels.hideSidebar : labels.showSidebar}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/25 bg-sun text-ink transition hover:bg-sun-deep max-lg:hidden"
    >
      {open ? <PanelLeftClose className="size-[18px]" aria-hidden /> : <PanelLeftOpen className="size-[18px]" aria-hidden />}
    </button>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {drawer && (
        <button type="button" aria-hidden tabIndex={-1} onClick={() => setDrawer(false)} className="fixed inset-0 z-40 bg-ink/40 lg:hidden" />
      )}

      {/* Content — padded by the rail (w-20) or the full panel (w-80) on lg */}
      <div className="min-h-dvh">
        <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-ink/10 bg-sun px-4 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-label={labels.showSidebar}
              className="grid size-9 place-items-center rounded-full border border-ink/25 text-ink transition hover:bg-white/60"
            >
              <PanelLeftOpen className="size-[18px]" aria-hidden />
            </button>
            <Link href="/" aria-label="I Love English">
              <Logo tagline={false} />
            </Link>
          </div>
          <div className="flex items-center gap-1.5">
            {!isLg && <NotificationCenter initialUnread={unread} />}
            <LanguageSwitcher tone="sun" />
          </div>
        </div>
        <div className="px-3 py-4 sm:px-5 lg:px-7 lg:py-6">{children}</div>
      </div>

      {/* Floating reopen on mobile when the drawer is closed */}
      {!drawer && (
        <button
          type="button"
          onClick={() => setDrawer(true)}
          aria-label={labels.showSidebar}
          className="fixed bottom-4 start-3 z-[55] grid size-11 place-items-center rounded-full border border-ink/25 bg-sun text-ink shadow-[0_8px_20px_-6px_rgba(20,20,20,0.5)] transition hover:bg-sun-deep lg:hidden"
        >
          <PanelLeftOpen className="size-5" aria-hidden />
        </button>
      )}

      <aside
        data-learner-sidebar={open ? "open" : "rail"}
        className={`fixed inset-y-0 start-0 z-50 flex w-80 flex-col bg-sun text-ink transition-[transform,width] duration-200 ${
          drawer ? "max-lg:translate-x-0" : "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full"
        } ${open ? "lg:w-80" : "lg:w-20"}`}
      >
        {/* Header row — logo, language, collapse */}
        <div className={`flex items-center gap-2 border-b border-ink/15 py-2.5 ${rail ? "justify-center px-2" : "justify-between px-4"}`}>
          {open && (
            <Link href="/" aria-label="I Love English" className="min-w-0">
              <Logo tagline={false} />
            </Link>
          )}
          <div className="flex shrink-0 items-center gap-1">
            {!rail && isLg && <NotificationCenter initialUnread={unread} />}
            {!rail && <LanguageSwitcher tone="sun" />}
            {toggle}
          </div>
          <button
            type="button"
            onClick={() => setDrawer(false)}
            aria-label={labels.hideSidebar}
            className="grid size-9 place-items-center rounded-full border border-ink/25 text-ink transition hover:bg-white/60 lg:hidden"
          >
            <PanelLeftClose className="size-[18px]" aria-hidden />
          </button>
        </div>

        {/* Nav */}
        <nav aria-label={labels.nav} className={`no-scrollbar mt-2 flex-1 space-y-0.5 overflow-y-auto ${rail ? "px-2" : "px-3"}`}>
          {renderItems(items.filter((i) => i.href !== "/profile"), rail)}

          {areas.length > 0 && (
            <>
              {!rail && (
                <p className="px-3.5 pb-0.5 pt-2.5 text-[11px] font-bold uppercase tracking-widest text-ink/50">{labels.spaces}</p>
              )}
              {rail && <hr className="mx-1 my-2 border-ink/15" aria-hidden />}
              {renderItems(areas, rail)}
            </>
          )}

          {!rail && (
            <p className="px-3.5 pb-0.5 pt-2.5 text-[11px] font-bold uppercase tracking-widest text-ink/50">{labels.nav}</p>
          )}
          {rail && <hr className="mx-1 my-2 border-ink/15" aria-hidden />}
          <Link
            href="/forgot-password"
            title={rail ? labels.resetPassword : undefined}
            aria-label={rail ? labels.resetPassword : undefined}
            onClick={() => setDrawer(false)}
            className={itemCls(false, rail)}
          >
            <KeyRound size={20} aria-hidden className="shrink-0" />
            {!rail && labels.resetPassword}
          </Link>
        </nav>

        {/* Profile + bottom actions — one compact row so the nav fits */}
        {!rail ? (
          <div className="flex items-center gap-2 border-t border-ink/15 p-2.5">
            <Link href="/profile" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg bg-ink/10 p-2 transition hover:bg-ink/15">
              <Avatar name={name} fileId={avatarFileId} size="sm" className="ring-ink/15" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[14px] font-bold leading-tight">{name}</span>
                <span className="block text-[11px] font-semibold leading-tight text-ink/65">{levelLabel}</span>
              </span>
            </Link>
            <Link
              href="/"
              title={labels.backToSite}
              aria-label={labels.backToSite}
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-ink/25 text-ink transition hover:bg-white/50"
            >
              <Home className="size-4" aria-hidden />
            </Link>
            <form action={logoutAction}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                title={labels.signOut}
                aria-label={labels.signOut}
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink text-sun transition hover:bg-[#2a2a2a]"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 border-t border-ink/15 p-2">
            <Link href="/profile" title={name} aria-label={name} className={itemCls(false, true)}>
              <Avatar name={name} fileId={avatarFileId} size="sm" className="ring-ink/15" />
            </Link>
            <Link href="/" title={labels.backToSite} aria-label={labels.backToSite} className={itemCls(false, true)}>
              <Home size={18} aria-hidden />
            </Link>
            <form action={logoutAction}>
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" title={labels.signOut} aria-label={labels.signOut} className={itemCls(false, true)}>
                <LogOut size={18} aria-hidden />
              </button>
            </form>
          </div>
        )}
      </aside>
    </>
  );
}
