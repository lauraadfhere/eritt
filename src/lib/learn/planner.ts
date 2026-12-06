import "server-only";
import { Query, list, safe, type Row } from "@/lib/db";
import { lessonById, lessons, pathFor, slugForId } from "@/lib/library";
import { progressFor, reviewCounts } from "@/lib/learn/data";
import type { ActivityEvent, Assignment, ClassRow, LessonProgress, Profile } from "@/lib/types";

export type PlanKind = "lesson" | "assignment" | "review" | "practice" | "conversation" | "recap";
export type PlanTask = {
  id: string;
  kind: PlanKind;
  title: string;
  href: string;
  minutes: number;
  done: boolean;
  /** Done automatically from real activity (lesson completed, nothing due). */
  auto: boolean;
  priority: boolean;
};
export type PlanDay = { key: string; weekday: number; isToday: boolean; isPast: boolean; tasks: PlanTask[] };
export type WeekPlan = {
  days: PlanDay[];
  today: PlanDay;
  catchUp: PlanTask[];
  budget: number;
  reviewsDue: number;
  stats: { total: number; done: number; minutes: number; minutesDone: number };
};

const TZ = "Africa/Algiers";
const DAY = 86_400_000;
export const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const keyToUtc = (key: string) => Date.parse(`${key}T00:00:00Z`);
const addDays = (key: string, n: number) => new Date(keyToUtc(key) + n * DAY).toISOString().slice(0, 10);

// Daily budget: the learner's own setting, else a default per mode.
function budgetFor(p: Profile) {
  if (p.dailyMinutes) return Math.max(5, Math.min(120, p.dailyMinutes));
  return p.mode === "intensive" || p.mode === "exam" ? 40 : p.mode === "quick" ? 10 : 20;
}

// Lessons to schedule: the recommended path first, then same-level lessons,
// skipping anything completed before the week began (keeps the week stable
// while lessons get ticked off).
function lessonQueue(p: Profile, completedBefore: Set<string>) {
  const ids = [...pathFor(p).lessons, ...lessons.filter((l) => !p.cefrCurrent || l.cefr.startsWith(p.cefrCurrent)).map((l) => l.id)];
  return [...new Set(ids)].filter((id) => slugForId(id) && !completedBefore.has(id));
}

export function buildWeekPlan(input: {
  profile: Profile;
  progress: LessonProgress[];
  reviewsDue: number;
  assignments: Assignment[];
  doneKeys: Set<string>;
  now?: Date;
}): WeekPlan {
  const { profile, progress, reviewsDue, assignments, doneKeys } = input;
  const todayKey = dayKey(input.now ?? new Date());
  const weekStart = addDays(todayKey, -new Date(keyToUtc(todayKey)).getUTCDay()); // Sunday
  const budget = budgetFor(profile);
  const completed = new Set(progress.filter((r) => r.status === "completed").map((r) => r.lessonId));
  const completedBefore = new Set(
    progress.filter((r) => r.status === "completed" && r.completedAt && dayKey(new Date(r.completedAt)) < weekStart).map((r) => r.lessonId),
  );
  const queue = lessonQueue(profile, completedBefore);
  const conversationFirst = profile.mode === "conversation" || profile.goal === "travel";

  const days: PlanDay[] = [];
  for (let i = 0; i < 7; i++) {
    const key = addDays(weekStart, i);
    const tasks: PlanTask[] = [];
    const task = (kind: PlanKind, ref: string, title: string, href: string, minutes: number, extra: Partial<PlanTask> = {}) => {
      const id = `${key}:${kind}:${ref}`;
      tasks.push({ id, kind, title, href, minutes, done: doneKeys.has(id), auto: false, priority: false, ...extra });
    };

    // Teacher assignments due this day come first.
    for (const a of assignments.filter((a) => a.dueAt && dayKey(new Date(a.dueAt)) === key)) {
      const isDone = completed.has(a.lessonId);
      task("assignment", a.lessonId, a.title, `/lessons/${slugForId(a.lessonId) ?? ""}`, lessonById(a.lessonId)?.minutes || 15, { priority: true, done: isDone, auto: isDone });
    }

    // Spaced-repetition review every day; today's reflects what is really due.
    if (key === todayKey && reviewsDue === 0) task("review", "srs", "No words due — memory is fresh", "/review", 0, { done: true, auto: true });
    else task("review", "srs", key === todayKey ? `Review ${reviewsDue} due words` : "Review due words", "/review", 5);

    if (i === 5) {
      // Friday: light recap day.
      task("recap", "week", "Weekly recap — look back at your progress", "/progress", 10);
    } else {
      let left = budget - 5;
      const lessonsToday = budget >= 40 ? 2 : budget >= 15 ? 1 : i % 2 === 0 ? 1 : 0;
      for (let n = 0; n < lessonsToday && queue.length; n++) {
        const id = queue.shift()!;
        const l = lessonById(id)!;
        const isDone = completed.has(id);
        task("lesson", id, `${l.id} · ${l.title}`, `/lessons/${slugForId(id)}`, l.minutes || 15, { done: isDone || doneKeys.has(`${key}:lesson:${id}`), auto: isDone });
        left -= l.minutes || 15;
      }
      if (left >= 8 || lessonsToday === 0) {
        const talk = conversationFirst || i % 2 === 1;
        task(talk ? "conversation" : "practice", talk ? "ai" : "drill", talk ? "Conversation practice" : "Practice exercises", talk ? "/ai-practice" : "/practice", 10);
      }
    }
    days.push({ key, weekday: i, isToday: key === todayKey, isPast: key < todayKey, tasks });
  }

  // Smart catch-up: unfinished lessons/assignments from earlier days roll
  // into today instead of silently disappearing.
  const scheduledToday = new Set(days.find((d) => d.isToday)?.tasks.map((t) => t.id.split(":").slice(1).join(":")));
  const seen = new Set<string>();
  const catchUp = days
    .filter((d) => d.isPast)
    .flatMap((d) => d.tasks)
    .filter((t) => !t.done && (t.kind === "lesson" || t.kind === "assignment"))
    .filter((t) => {
      const ref = t.id.split(":").slice(1).join(":");
      if (seen.has(ref) || scheduledToday.has(ref)) return false;
      seen.add(ref);
      return true;
    });

  const all = days.flatMap((d) => d.tasks).filter((t) => t.minutes > 0 || !t.auto);
  return {
    days,
    today: days.find((d) => d.isToday)!,
    catchUp,
    budget,
    reviewsDue,
    stats: {
      total: all.length,
      done: all.filter((t) => t.done).length,
      minutes: all.reduce((n, t) => n + t.minutes, 0),
      minutesDone: all.filter((t) => t.done).reduce((n, t) => n + t.minutes, 0),
    },
  };
}

// Loads everything the plan needs for the active profile.
export async function loadWeekPlan(profile: Row<Profile>) {
  const todayKey = dayKey(new Date());
  const weekStart = addDays(todayKey, -new Date(keyToUtc(todayKey)).getUTCDay());
  const weekEnd = addDays(weekStart, 7);
  const [progress, reviews, classes, events] = await Promise.all([
    safe(() => progressFor(profile.$id), []),
    safe(() => reviewCounts(profile.$id), { total: 0, due: 0, mastered: 0 }),
    safe(() => list<ClassRow>("classes", [Query.contains("learnerIds", profile.$id), Query.equal("archived", false), Query.limit(10)]), []),
    safe(
      () =>
        list<ActivityEvent>("activity_events", [
          Query.equal("profileId", profile.$id),
          Query.equal("type", "plan"),
          Query.greaterThanEqual("refKey", weekStart),
          Query.lessThan("refKey", weekEnd),
          Query.limit(300),
        ]),
      [],
    ),
  ]);
  const assignments = classes.length
    ? await safe(() => list<Assignment>("assignments", [Query.equal("classId", classes.map((c) => c.$id)), Query.limit(100)]), [])
    : [];
  return buildWeekPlan({
    profile,
    progress,
    reviewsDue: reviews.due,
    assignments,
    doneKeys: new Set(events.map((e) => e.refKey ?? "")),
  });
}

export type MonthDay = { key: string; inMonth: boolean; isToday: boolean; hits: number; lessons: string[]; due: { title: string; done: boolean }[]; planDone: number };
export type MonthView = {
  monthKey: string;
  prev: string;
  next: string;
  weeks: MonthDay[][];
  activeDays: number;
  insights: { bestHour: number | null; bestWeekday: number | null; remainingLessons: number; finishKey: string | null; budget: number };
};

const hourIn = (iso: string) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(new Date(iso)));
const shiftMonth = (monthKey: string, n: number) => {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};

// Month calendar: real activity heat, lessons completed, teacher deadlines,
// ticked plan tasks — plus insights learned from the last 60 days.
export async function loadMonth(profile: Row<Profile>, monthKey?: string): Promise<MonthView> {
  const todayKey = dayKey(new Date());
  const month = monthKey && /^\d{4}-\d{2}$/.test(monthKey) ? monthKey : todayKey.slice(0, 7);
  const first = `${month}-01`;
  const next = `${shiftMonth(month, 1)}-01`;
  const gridStart = addDays(first, -new Date(keyToUtc(first)).getUTCDay());
  const lastDay = addDays(next, -1);
  const gridEnd = addDays(lastDay, 6 - new Date(keyToUtc(lastDay)).getUTCDay());
  const since = [addDays(todayKey, -60), gridStart].sort()[0];

  const [events, progress, classes] = await Promise.all([
    safe(() => list<ActivityEvent>("activity_events", [Query.equal("profileId", profile.$id), Query.greaterThanEqual("dayKey", since), Query.limit(2000)]), []),
    safe(() => progressFor(profile.$id), []),
    safe(() => list<ClassRow>("classes", [Query.contains("learnerIds", profile.$id), Query.limit(10)]), []),
  ]);
  const assignments = classes.length
    ? await safe(() => list<Assignment>("assignments", [Query.equal("classId", classes.map((c) => c.$id)), Query.limit(200)]), [])
    : [];
  const completed = new Set(progress.filter((r) => r.status === "completed").map((r) => r.lessonId));

  const weeks: MonthDay[][] = [];
  let activeDays = 0;
  for (let key = gridStart; key <= gridEnd; key = addDays(key, 1)) {
    const dayEvents = events.filter((e) => e.dayKey === key && e.type !== "plan");
    const day: MonthDay = {
      key,
      inMonth: key >= first && key < next,
      isToday: key === todayKey,
      hits: dayEvents.reduce((n, e) => n + (e.hits || 1), 0),
      lessons: progress.filter((r) => r.completedAt && dayKey(new Date(r.completedAt)) === key).map((r) => r.lessonId),
      due: assignments.filter((a) => a.dueAt && dayKey(new Date(a.dueAt)) === key).map((a) => ({ title: a.title, done: completed.has(a.lessonId) })),
      planDone: events.filter((e) => e.type === "plan" && (e.refKey ?? "").startsWith(key)).length,
    };
    if (day.inMonth && (day.hits || day.lessons.length)) activeDays++;
    if (!weeks.length || weeks[weeks.length - 1].length === 7) weeks.push([]);
    weeks[weeks.length - 1].push(day);
  }

  // Insights from the last 60 days of real activity.
  const recent = events.filter((e) => e.dayKey >= addDays(todayKey, -60) && e.type !== "plan");
  const hours = new Map<number, number>();
  for (const e of recent) hours.set(hourIn(e.$createdAt), (hours.get(hourIn(e.$createdAt)) ?? 0) + 1);
  const weekdays = new Map<number, Set<string>>();
  for (const e of recent) {
    const wd = new Date(keyToUtc(e.dayKey)).getUTCDay();
    weekdays.set(wd, (weekdays.get(wd) ?? new Set()).add(e.dayKey));
  }
  const top = <K,>(m: Map<K, number>) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const budget = budgetFor(profile);
  const remaining = lessonQueue(profile, completed);
  const minutes = remaining.reduce((n, id) => n + (lessonById(id)?.minutes || 15), 0);
  const studyDays = Math.ceil((minutes / Math.max(budget - 5, 5)) * (7 / 6)); // Fridays are light
  return {
    monthKey: month,
    prev: shiftMonth(month, -1),
    next: shiftMonth(month, 1),
    weeks,
    activeDays,
    insights: {
      bestHour: recent.length >= 3 ? top(hours) : null,
      bestWeekday: recent.length >= 3 ? top(new Map([...weekdays].map(([k, v]) => [k, v.size]))) : null,
      remainingLessons: remaining.length,
      finishKey: remaining.length ? addDays(todayKey, studyDays) : null,
      budget,
    },
  };
}
