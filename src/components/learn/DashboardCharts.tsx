import type { ReactNode } from "react";
import type { Localized } from "@/lib/content/types";

// Pure server-rendered dashboard visuals — CSS bars + SVG rings, no client JS.

export function WeeklyActivity({ days, title, emptyLabel, minLabel }: {
  days: { label: string; value: number; today: boolean }[];
  title: ReactNode;
  emptyLabel: ReactNode;
  minLabel: string;
}) {
  const max = Math.max(1, ...days.map((d) => d.value));
  const total = days.reduce((a, d) => a + d.value, 0);
  return (
    <div className="flex h-full flex-col rounded-md border border-line bg-white p-5 shadow-[0_1px_3px_rgba(20,20,20,0.07)]">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-bold text-ink">{title}</h3>
        <span className="text-xs font-semibold text-muted" dir="ltr">
          {total} {minLabel}
        </span>
      </div>
      {total === 0 ? (
        <p className="mt-4 text-sm text-muted">{emptyLabel}</p>
      ) : (
        <div className="mt-5 flex flex-1 items-end gap-2 sm:gap-3" role="img" aria-label={typeof title === "string" ? title : "weekly activity"}>
          {days.map((d, i) => (
            <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <span className="text-[10px] font-bold text-muted" dir="ltr">{d.value > 0 ? d.value : ""}</span>
              <div
                className={`w-full rounded-t-sm ${d.today ? "bg-link" : "bg-sun"}`}
                style={{ height: `${Math.max(d.value > 0 ? 6 : 2, (d.value / max) * 96)}px` }}
                title={`${d.label}: ${d.value} ${minLabel}`}
              />
              <span className={`w-full truncate text-center text-[10px] ${d.today ? "font-bold text-ink" : "text-muted"}`}>{d.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ScoreRing({ value, title, caption }: { value: number; title: ReactNode; caption: ReactNode }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const filled = (Math.min(100, Math.max(0, value)) / 100) * c;
  return (
    <div className="flex h-full flex-col rounded-md border border-line bg-white p-5 shadow-[0_1px_3px_rgba(20,20,20,0.07)]">
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      <div className="mt-4 flex flex-1 items-center gap-5">
        <svg viewBox="0 0 100 100" className="size-28 shrink-0 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-panel)" strokeWidth="12" />
          <circle
            cx="50" cy="50" r={r} fill="none" stroke="var(--color-sun)" strokeWidth="12"
            strokeDasharray={`${filled} ${c}`} strokeLinecap="round"
          />
        </svg>
        <div>
          <p className="font-display text-4xl font-semibold text-ink" dir="ltr">{value}%</p>
          <p className="mt-1 max-w-44 text-[13px] leading-snug text-muted">{caption}</p>
        </div>
      </div>
    </div>
  );
}

export function PathRing({ done, total, title, caption }: { done: number; total: number; title: ReactNode; caption: ReactNode }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex h-full flex-col rounded-md border border-line bg-white p-5 shadow-[0_1px_3px_rgba(20,20,20,0.07)]">
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      <div className="mt-4 flex flex-1 items-center gap-5">
        <svg viewBox="0 0 100 100" className="size-28 shrink-0 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-panel)" strokeWidth="12" />
          <circle
            cx="50" cy="50" r={r} fill="none" stroke="var(--color-link)" strokeWidth="12"
            strokeDasharray={`${(pct / 100) * c} ${c}`} strokeLinecap="round"
          />
        </svg>
        <div>
          <p className="font-display text-4xl font-semibold text-ink" dir="ltr">
            {done}<span className="text-xl text-muted">/{total}</span>
          </p>
          <p className="mt-1 max-w-44 text-[13px] leading-snug text-muted">{caption}</p>
        </div>
      </div>
    </div>
  );
}

type Award = { icon: ReactNode; label: Localized; detail: Localized; earned: boolean };

export function Accomplishments({ awards, title, pick }: { awards: Award[]; title: ReactNode; pick: (l: Localized) => string }) {
  const earned = awards.filter((a) => a.earned).length;
  return (
    <div className="rounded-md border border-line bg-white p-5 shadow-[0_1px_3px_rgba(20,20,20,0.07)]">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-bold text-ink">{title}</h3>
        <span className="text-xs font-semibold text-muted" dir="ltr">{earned}/{awards.length}</span>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {awards.map((a, i) => (
          <li
            key={i}
            className={`flex flex-col items-center rounded-md border px-3 py-4 text-center ${
              a.earned ? "border-sun-deep bg-sun-soft" : "border-dashed border-line bg-panel opacity-60"
            }`}
          >
            <span aria-hidden className={`grid size-9 place-items-center rounded-full ${a.earned ? "bg-sun text-ink" : "bg-white text-muted"}`}>
              {a.icon}
            </span>
            <span className={`mt-2 text-[12px] font-bold ${a.earned ? "text-ink" : "text-muted"}`}>{pick(a.label)}</span>
            <span className="mt-0.5 text-[11px] leading-snug text-muted">{pick(a.detail)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
