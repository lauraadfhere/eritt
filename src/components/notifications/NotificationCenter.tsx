"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Award, Bell, BellRing, BookOpen, CheckCheck, Flame, Inbox, MessageSquareText, MonitorPlay, RotateCcw, Users, X, type LucideIcon } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";

type Item = { id: string; kind: string; title: string; body: string | null; href: string | null; read: boolean; at: string };

const KIND_ICON: Record<string, LucideIcon> = {
  feedback: MessageSquareText,
  lesson: BookOpen,
  streak: Flame,
  review: RotateCcw,
  certificate: Award,
  material: MonitorPlay,
  submission: Inbox,
  class: Users,
};

const L = {
  title: { ar: "الإشعارات", en: "Notifications", fr: "Notifications" },
  all: { ar: "الكل", en: "All", fr: "Tout" },
  unread: { ar: "غير مقروءة", en: "Unread", fr: "Non lues" },
  markAll: { ar: "علّم الكل مقروءًا", en: "Mark all read", fr: "Tout marquer lu" },
  empty: { ar: "لا إشعارات هنا.", en: "You're all caught up.", fr: "Rien de nouveau." },
  seeAll: { ar: "كل الإشعارات", en: "See all notifications", fr: "Toutes les notifications" },
  enable: { ar: "فعّل تنبيهات سطح المكتب", en: "Enable desktop alerts", fr: "Activer les alertes" },
  today: { ar: "اليوم", en: "Today", fr: "Aujourd'hui" },
  earlier: { ar: "سابقًا", en: "Earlier", fr: "Plus tôt" },
} as const;

const POLL_MS = 30_000;

export function NotificationCenter({ initialUnread = 0, tone = "sun" }: { initialUnread?: number; tone?: "sun" | "light" }) {
  const locale = useLocale() as "ar" | "en" | "fr";
  const t = (k: keyof typeof L) => L[k][locale] ?? L[k].en;
  const router = useRouter();
  const [unread, setUnread] = useState(initialUnread);
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [toasts, setToasts] = useState<Item[]>([]);
  // Permission is only read when the panel opens (client-only), so a lazy
  // initialiser is hydration-safe.
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported",
  );
  const [now, setNow] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const lastSeen = useRef<string | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/notifications", { cache: "no-store" }).catch(() => null);
    if (!res?.ok) return;
    const data = (await res.json()) as { unread: number; items: Item[] };
    setUnread(data.unread);
    setItems(data.items);
    setNow(Date.now());
    const newest = data.items[0]?.at ?? null;
    // Toast only items that arrived after the first load.
    if (lastSeen.current !== null) {
      const fresh = data.items.filter((i) => !i.read && i.at > lastSeen.current!).slice(0, 3);
      if (fresh.length) {
        setToasts((cur) => [...fresh, ...cur].slice(0, 3));
        if (document.hidden && "Notification" in window && Notification.permission === "granted") {
          for (const f of fresh) new Notification(f.title, { body: f.body ?? undefined, icon: "/icon.png", tag: f.id });
        }
      }
    }
    if (newest && (!lastSeen.current || newest > lastSeen.current)) lastSeen.current = newest;
    else if (lastSeen.current === null) lastSeen.current = "";
  }, []);

  // Poll while the tab is visible; refresh instantly on focus.
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    const id = window.setInterval(() => !document.hidden && void load(), POLL_MS);
    const onVis = () => !document.hidden && void load();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onVis);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onVis);
    };
  }, [load]);

  // Unread count in the tab title.
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\+?\)\s*/, "");
    document.title = unread > 0 ? `(${unread > 99 ? "99+" : unread}) ${base}` : base;
  }, [unread]);

  useEffect(() => {
    if (!toasts.length) return;
    const id = window.setTimeout(() => setToasts((cur) => cur.slice(0, -1)), 6500);
    return () => window.clearTimeout(id);
  }, [toasts]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!panel.current?.contains(n) && !btn.current?.contains(n)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open && btn.current) {
      const r = btn.current.getBoundingClientRect();
      const w = Math.min(380, window.innerWidth - 16);
      const left = locale === "ar" ? Math.max(8, r.right - w) : Math.min(r.left, window.innerWidth - w - 8);
      setPos({ top: r.bottom + 8, left });
      void load();
    }
    setOpen((v) => !v);
  };

  const mark = async (body: { ids?: string[]; all?: boolean }) => {
    setItems((cur) => cur.map((i) => (body.all || body.ids?.includes(i.id) ? { ...i, read: true } : i)));
    setUnread((u) => (body.all ? 0 : Math.max(0, u - (body.ids?.length ?? 0))));
    await fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  };

  const openItem = (i: Item) => {
    if (!i.read) void mark({ ids: [i.id] });
    setOpen(false);
    setToasts((cur) => cur.filter((x) => x.id !== i.id));
    if (i.href) router.push(i.href);
  };

  const enableDesktop = async () => {
    if (!("Notification" in window)) return;
    setPerm(await Notification.requestPermission());
  };

  const rel = (iso: string) => {
    const diff = (new Date(iso).getTime() - (now || new Date(iso).getTime())) / 1000;
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    const abs = Math.abs(diff);
    if (abs < 60) return rtf.format(Math.round(diff), "second");
    if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
    return rtf.format(Math.round(diff / 86400), "day");
  };

  const shown = onlyUnread ? items.filter((i) => !i.read) : items;
  const todayKey = new Date().toDateString();
  const groups = [
    { label: t("today"), list: shown.filter((i) => new Date(i.at).toDateString() === todayKey) },
    { label: t("earlier"), list: shown.filter((i) => new Date(i.at).toDateString() !== todayKey) },
  ].filter((g) => g.list.length);

  const row = (i: Item, compact = false) => {
    const Icon = KIND_ICON[i.kind] ?? Bell;
    return (
      <button key={i.id} type="button" onClick={() => openItem(i)} className={`flex w-full items-start gap-3 px-4 py-3 text-start transition hover:bg-sun-soft ${i.read ? "" : "bg-sun-soft/50"}`}>
        <span className={`grid size-9 shrink-0 place-items-center ${i.read ? "bg-panel text-muted" : "bg-sun text-ink"}`}><Icon className="size-4" aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className={`block text-[14px] leading-snug ${i.read ? "font-medium text-text" : "font-bold text-ink"}`}>{i.title}</span>
          {i.body && !compact && <span className="mt-0.5 line-clamp-2 block text-[12.5px] text-muted">{i.body}</span>}
          <span className="mt-0.5 block text-[11.5px] font-semibold text-muted">{rel(i.at)}</span>
        </span>
        {!i.read && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-danger" aria-hidden />}
      </button>
    );
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`${t("title")}${unread ? ` (${unread})` : ""}`}
        className={`relative grid size-9 shrink-0 place-items-center rounded-full transition ${tone === "sun" ? "border border-ink/25 text-ink hover:bg-white/60" : "text-text hover:bg-panel"}`}
      >
        {unread > 0 ? <BellRing className="size-[18px]" aria-hidden /> : <Bell className="size-[18px]" aria-hidden />}
        {unread > 0 && (
          <span className="absolute -end-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-[18px] text-white" dir="ltr">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && pos && (
        <div ref={panel} role="dialog" aria-label={t("title")} style={{ top: pos.top, left: pos.left }} className="fixed z-[80] w-[min(380px,calc(100vw-16px))] border border-ink/15 bg-white text-ink shadow-[0_24px_60px_-20px_rgba(20,20,20,0.45)]">
          <div className="flex items-center justify-between gap-2 border-b border-rule px-4 py-3">
            <h2 className="font-display text-[17px] font-bold">{t("title")}</h2>
            {unread > 0 && (
              <button type="button" onClick={() => void mark({ all: true })} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-link hover:underline">
                <CheckCheck className="size-4" aria-hidden />
                {t("markAll")}
              </button>
            )}
          </div>
          <div className="flex gap-1 border-b border-rule px-3 py-2">
            {([false, true] as const).map((u) => (
              <button key={String(u)} type="button" onClick={() => setOnlyUnread(u)} className={`px-3 py-1 text-[12.5px] font-bold ${onlyUnread === u ? "bg-ink text-sun" : "text-muted hover:text-ink"}`}>
                {u ? `${t("unread")} (${unread})` : t("all")}
              </button>
            ))}
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {groups.length === 0 ? (
              <p className="px-4 py-8 text-center text-[14px] text-muted">{t("empty")}</p>
            ) : (
              groups.map((g) => (
                <div key={g.label}>
                  <p className="bg-panel px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-muted">{g.label}</p>
                  <div className="divide-y divide-rule">{g.list.map((i) => row(i))}</div>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-rule px-4 py-2.5">
            <Link href="/notifications" onClick={() => setOpen(false)} className="text-[13px] font-bold text-link hover:underline">{t("seeAll")}</Link>
            {perm === "default" && (
              <button type="button" onClick={() => void enableDesktop()} className="text-[12.5px] font-bold text-ink underline underline-offset-2 hover:text-link">{t("enable")}</button>
            )}
          </div>
        </div>
      )}

      {toasts.length > 0 && (
        <div className="fixed bottom-20 end-4 z-[85] flex w-[min(360px,calc(100vw-32px))] flex-col gap-2" aria-live="polite">
          {toasts.map((i) => (
            <div key={i.id} className="flex items-stretch bg-ink text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)]">
              <span className="w-1.5 shrink-0 bg-sun" aria-hidden />
              <button type="button" onClick={() => openItem(i)} className="min-w-0 flex-1 px-3 py-3 text-start">
                <span className="block text-[11px] font-bold uppercase tracking-widest text-sun">{t("title")}</span>
                <span className="mt-0.5 block text-[14px] font-bold leading-snug">{i.title}</span>
                {i.body && <span className="mt-0.5 line-clamp-2 block text-[12.5px] text-white/70">{i.body}</span>}
              </button>
              <button type="button" onClick={() => setToasts((cur) => cur.filter((x) => x.id !== i.id))} aria-label="Dismiss" className="grid w-9 shrink-0 place-items-center text-white/60 hover:text-white">
                <X className="size-4" aria-hidden />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
