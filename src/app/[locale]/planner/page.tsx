import type { Metadata } from "next";
import { CalendarCheck, CalendarDays, Clock, Flame, LayoutList, Settings2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LearnShell } from "@/components/learn/LearnShell";
import { PlannerBoard } from "@/components/learn/PlannerBoard";
import { PlannerCalendar } from "@/components/learn/PlannerCalendar";
import { requireSession } from "@/lib/session";
import { loadMonth, loadWeekPlan } from "@/lib/learn/planner";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/planner">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "المخطّط الذكي", en: "Smart planner", fr: "Planning intelligent" }) };
}

// Smart weekly planner: builds the week from the learner's path, daily
// budget, due reviews and teacher deadlines; missed work rolls into catch-up.
export default async function PlannerPage({ params, searchParams }: PageProps<"/[locale]/planner">) {
  const { locale } = await params;
  const sp = await searchParams;
  const view = sp.view === "month" ? "month" : "week";
  const t = localize(locale);
  const session = await requireSession();
  const [plan, month] = await Promise.all([
    loadWeekPlan(session.active),
    view === "month" ? loadMonth(session.active, typeof sp.month === "string" ? sp.month : undefined) : Promise.resolve(null),
  ]);
  const pct = plan.stats.total ? Math.round((plan.stats.done / plan.stats.total) * 100) : 0;
  const todayLeft = plan.today.tasks.filter((x) => !x.done);
  const tip = plan.catchUp.length
    ? t({ ar: `لديك ${plan.catchUp.length} مهام متأخرة — ابدأ بها اليوم.`, en: `You have ${plan.catchUp.length} catch-up tasks — start with those today.`, fr: `${plan.catchUp.length} tâches en retard — commencez par elles.` })
    : todayLeft.length === 0
      ? t({ ar: "أنجزت خطة اليوم. أحسنت!", en: "Today's plan is done. Great work!", fr: "Plan du jour terminé. Bravo !" })
      : plan.reviewsDue > 20
        ? t({ ar: "كلمات كثيرة مستحقة — ابدأ بالمراجعة قبل الدرس الجديد.", en: "Lots of words are due — review before starting something new.", fr: "Beaucoup de mots à réviser — commencez par là." })
        : t({ ar: `تبقّى ${todayLeft.length} مهام اليوم.`, en: `${todayLeft.length} tasks left today.`, fr: `${todayLeft.length} tâches restantes aujourd'hui.` });

  return (
    <LearnShell active="/planner">
      <div className="space-y-6">
        <header className="grid gap-4 bg-ink p-6 text-white md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-widest text-sun">
              <CalendarCheck className="size-4" aria-hidden />
              {t({ ar: "خطة هذا الأسبوع", en: "This week's plan", fr: "Plan de la semaine" })}
            </p>
            <h1 className="mt-2 font-hand text-[2.4rem] leading-tight text-white">{t({ ar: "المخطّط الذكي", en: "Smart planner", fr: "Planning intelligent" })}</h1>
            <p className="mt-1 max-w-xl text-[14px] text-white/70">{tip}</p>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative grid size-24 place-items-center" role="img" aria-label={`${pct}%`}>
              <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--color-sun)" strokeWidth="3.5" strokeDasharray={`${(pct / 100) * 97.4} 97.4`} />
              </svg>
              <span className="font-display text-[22px] font-bold" dir="ltr">{pct}%</span>
            </div>
            <dl className="space-y-1.5 text-[13px]">
              <div className="flex items-center gap-2"><Flame className="size-4 text-sun" aria-hidden /><dt className="sr-only">Streak</dt><dd dir="auto">{session.active.streakDays ?? 0} {t({ ar: "أيام متتالية", en: "day streak", fr: "jours de suite" })}</dd></div>
              <div className="flex items-center gap-2"><Clock className="size-4 text-sun" aria-hidden /><dt className="sr-only">Minutes</dt><dd dir="auto">{plan.stats.minutesDone}/{plan.stats.minutes} min</dd></div>
              <div className="flex items-center gap-2"><Settings2 className="size-4 text-sun" aria-hidden /><dt className="sr-only">Budget</dt><dd><Link href="/profile" className="underline underline-offset-2 hover:text-sun" dir="auto">{plan.budget} {t({ ar: "د/يوم — غيّر", en: "min/day — change", fr: "min/jour — modifier" })}</Link></dd></div>
            </dl>
          </div>
        </header>

        <nav aria-label={t({ ar: "طريقة العرض", en: "View", fr: "Affichage" })} className="flex w-fit border border-ink">
          {([
            ["week", LayoutList, t({ ar: "خطة الأسبوع", en: "Week plan", fr: "Semaine" })],
            ["month", CalendarDays, t({ ar: "التقويم", en: "Calendar", fr: "Calendrier" })],
          ] as const).map(([key, Icon, label]) => (
            <Link key={key} href={`/planner?view=${key}`} aria-current={view === key ? "page" : undefined} className={`inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-bold ${view === key ? "bg-ink text-sun" : "bg-white text-ink hover:bg-sun-soft"}`}>
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>

        {month ? <PlannerCalendar view={month} locale={locale} /> : <PlannerBoard
          days={plan.days}
          catchUp={plan.catchUp}
          locale={locale}
          labels={{
            today: t({ ar: "اليوم", en: "Today", fr: "Aujourd'hui" }),
            catchUp: t({ ar: "استدراك", en: "Catch up", fr: "Rattrapage" }),
            catchUpHint: t({ ar: "مهام فاتتك هذا الأسبوع — نقلناها إلى اليوم.", en: "Tasks you missed earlier this week — moved to today.", fr: "Tâches manquées cette semaine — reportées à aujourd'hui." }),
            empty: t({ ar: "يوم راحة", en: "Rest day", fr: "Repos" }),
          }}
        />}

        <p className="text-[12.5px] text-muted">
          {t({
            ar: "تُبنى الخطة من مسارك، مدتك اليومية، الكلمات المستحقة، وآجال واجبات أستاذك. الدروس المكتملة تُشطب تلقائيًا، والجمعة يوم مراجعة خفيف.",
            en: "Built from your path, daily time, due words and your teacher's deadlines. Completed lessons tick off automatically; Friday is a light recap day.",
            fr: "Construit depuis votre parcours, votre temps quotidien, les mots à réviser et les échéances. Les leçons terminées se cochent seules ; le vendredi est léger.",
          })}
        </p>
      </div>
    </LearnShell>
  );
}
