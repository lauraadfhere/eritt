"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Check, ClipboardCheck, Flag, MessagesSquare, RotateCcw, TrendingUp, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { togglePlanTask } from "@/lib/actions/workspace";
import type { PlanDay, PlanKind, PlanTask } from "@/lib/learn/planner";

const ICON: Record<PlanKind, LucideIcon> = {
  lesson: BookOpen,
  assignment: Flag,
  review: RotateCcw,
  practice: ClipboardCheck,
  conversation: MessagesSquare,
  recap: TrendingUp,
};

function TaskRow({ task, onToggle, compact }: { task: PlanTask; onToggle: (t: PlanTask) => void; compact?: boolean }) {
  const Icon = ICON[task.kind];
  return (
    <li className={`flex items-start gap-2.5 border-s-4 bg-white p-2.5 ${task.priority ? "border-danger" : task.done ? "border-brand" : "border-sun"} ${task.done ? "opacity-70" : ""}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.title}
        disabled={task.auto}
        onClick={() => onToggle(task)}
        className={`mt-0.5 grid size-5 shrink-0 place-items-center border-2 transition ${task.done ? "border-ink bg-ink text-sun" : "border-ink/40 hover:border-ink"} disabled:cursor-default`}
      >
        {task.done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
      </button>
      <div className="min-w-0 flex-1">
        <Link href={task.href} className={`flex items-start gap-1.5 text-[13.5px] font-semibold leading-snug text-ink hover:text-link ${task.done ? "line-through decoration-ink/40" : ""}`}>
          <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span className={compact ? "line-clamp-2" : ""} lang="en">{task.title}</span>
        </Link>
        {task.minutes > 0 && <span className="mt-0.5 block text-[11px] font-bold text-muted" dir="ltr">{task.minutes} min</span>}
      </div>
    </li>
  );
}

export function PlannerBoard({
  days,
  catchUp,
  locale,
  labels,
}: {
  days: PlanDay[];
  catchUp: PlanTask[];
  locale: string;
  labels: { today: string; catchUp: string; catchUpHint: string; empty: string };
}) {
  const router = useRouter();
  const [, start] = useTransition();
  const [done, setDone] = useOptimistic<Record<string, boolean>, { id: string; done: boolean }>(
    {},
    (state, change) => ({ ...state, [change.id]: change.done }),
  );
  const view = (t: PlanTask): PlanTask => (t.id in done ? { ...t, done: done[t.id] } : t);
  const toggle = (t: PlanTask) =>
    start(async () => {
      setDone({ id: t.id, done: !t.done });
      await togglePlanTask(t.id, !t.done);
      router.refresh();
    });
  const fmt = (key: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : locale, { timeZone: "UTC", ...opts }).format(new Date(`${key}T00:00:00Z`));

  return (
    <div className="space-y-6">
      {catchUp.length > 0 && (
        <section className="border-2 border-dashed border-danger/50 bg-danger-soft/50 p-4">
          <h2 className="font-display text-[18px] font-bold text-ink">{labels.catchUp}</h2>
          <p className="text-[13px] text-muted">{labels.catchUpHint}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {catchUp.map((t) => (
              <TaskRow key={t.id} task={view(t)} onToggle={toggle} />
            ))}
          </ul>
        </section>
      )}

      <div className="-mx-3 overflow-x-auto px-3 pb-2">
        <ol className="grid min-w-[980px] grid-cols-7 gap-2.5">
          {days.map((d) => {
            const tasks = d.tasks.map(view);
            const pct = tasks.length ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100) : 0;
            return (
              <li key={d.key} className={`flex flex-col ${d.isToday ? "bg-sun p-2.5 shadow-[0_14px_30px_-16px_rgba(20,20,20,0.5)]" : d.isPast ? "bg-panel p-2.5 opacity-80" : "bg-panel p-2.5"}`}>
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-[16px] font-bold capitalize text-ink">{fmt(d.key, { weekday: "short" })}</span>
                  <span className="text-[12px] font-semibold text-ink/60" dir="ltr">{fmt(d.key, { day: "numeric", month: "short" })}</span>
                </div>
                {d.isToday && <span className="mt-0.5 w-fit bg-ink px-1.5 text-[10px] font-bold uppercase tracking-wider text-sun">{labels.today}</span>}
                <div className="mt-2 h-1 bg-ink/10" aria-hidden>
                  <div className="h-full bg-ink transition-all" style={{ width: `${pct}%` }} />
                </div>
                <ul className="mt-2.5 flex-1 space-y-1.5">
                  {tasks.length === 0 ? <li className="text-[12px] text-muted">{labels.empty}</li> : tasks.map((t) => <TaskRow key={t.id} task={t} onToggle={toggle} compact />)}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
