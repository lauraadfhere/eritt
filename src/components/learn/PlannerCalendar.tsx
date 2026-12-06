import { CalendarClock, ChevronLeft, ChevronRight, Flag, Flame, Sparkles, Target } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { localize } from "@/lib/content/types";
import type { MonthView } from "@/lib/learn/planner";

const heat = (hits: number, lessons: number) => {
  const score = hits + lessons * 4;
  return score === 0 ? "bg-white" : score < 3 ? "bg-sun-soft" : score < 8 ? "bg-sun/60" : "bg-sun";
};

// Month calendar for the planner: activity heat, completed lessons, teacher
// deadlines and ticked plan tasks, with insights for planning smarter.
export function PlannerCalendar({ view, locale }: { view: MonthView; locale: string }) {
  const t = localize(locale);
  const lang = locale === "ar" ? "ar-DZ" : locale;
  const fmt = (key: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...o }).format(new Date(`${key}T00:00:00Z`));
  const weekdayNames = view.weeks[0].map((d) => fmt(d.key, { weekday: "short" }));
  const { bestHour, bestWeekday, remainingLessons, finishKey, budget } = view.insights;
  const hourLabel = bestHour === null ? null : new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 1, bestHour)));

  const insights = [
    {
      Icon: CalendarClock,
      title: t({ ar: "أفضل وقت للدراسة", en: "Your best study time", fr: "Votre meilleur moment" }),
      body: hourLabel
        ? t({ ar: `غالبًا تدرس حوالي ${hourLabel} — خصّص هذا الوقت يوميًا.`, en: `You usually study around ${hourLabel} — protect that slot every day.`, fr: `Vous étudiez souvent vers ${hourLabel} — gardez ce créneau.` })
        : t({ ar: "ادرس بضعة أيام وسنكتشف أفضل وقت لك.", en: "Study for a few days and we'll learn your best time.", fr: "Étudiez quelques jours pour découvrir votre créneau." }),
    },
    {
      Icon: Flame,
      title: t({ ar: "يومك الأكثر انتظامًا", en: "Most consistent day", fr: "Jour le plus régulier" }),
      body: bestWeekday === null
        ? t({ ar: "لا بيانات كافية بعد.", en: "Not enough data yet.", fr: "Pas encore assez de données." })
        : t({ ar: `أنت الأكثر انتظامًا يوم ${weekdayNames[bestWeekday]}. ضع الدروس الصعبة فيه.`, en: `You're most regular on ${weekdayNames[bestWeekday]}. Schedule harder lessons then.`, fr: `Vous êtes le plus régulier le ${weekdayNames[bestWeekday]}.` }),
    },
    {
      Icon: Target,
      title: t({ ar: "موعد إنهاء مسارك", en: "Path finish estimate", fr: "Fin estimée du parcours" }),
      body: finishKey
        ? t({ ar: `${remainingLessons} دروس متبقية — بمعدل ${budget} د/يوم تنهي حوالي ${fmt(finishKey, { day: "numeric", month: "long" })}.`, en: `${remainingLessons} lessons left — at ${budget} min/day you'll finish around ${fmt(finishKey, { day: "numeric", month: "long" })}.`, fr: `${remainingLessons} leçons restantes — à ${budget} min/jour, fin vers le ${fmt(finishKey, { day: "numeric", month: "long" })}.` })
        : t({ ar: "أنهيت مسارك! اختر مسارًا جديدًا.", en: "Path complete! Pick a new one.", fr: "Parcours terminé ! Choisissez-en un autre." }),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-3">
        {insights.map(({ Icon, title, body }) => (
          <div key={title} className="flex gap-3 border border-rule bg-white p-4">
            <span className="grid size-10 shrink-0 place-items-center bg-sun text-ink"><Icon className="size-5" aria-hidden /></span>
            <div>
              <p className="flex items-center gap-1 text-[12px] font-bold uppercase tracking-wider text-muted"><Sparkles className="size-3" aria-hidden />{title}</p>
              <p className="mt-1 text-[14px] leading-snug text-ink" dir="auto">{body}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="border border-rule bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-3">
          <Link href={`/planner?view=month&month=${view.prev}`} aria-label={t({ ar: "الشهر السابق", en: "Previous month", fr: "Mois précédent" })} className="grid size-9 place-items-center border border-rule hover:border-ink">
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
          </Link>
          <div className="text-center">
            <h2 className="font-display text-[20px] font-bold capitalize text-ink">{fmt(`${view.monthKey}-01`, { month: "long", year: "numeric" })}</h2>
            <p className="text-[12px] font-semibold text-muted">{t({ ar: `${view.activeDays} أيام نشاط`, en: `${view.activeDays} active days`, fr: `${view.activeDays} jours actifs` })}</p>
          </div>
          <Link href={`/planner?view=month&month=${view.next}`} aria-label={t({ ar: "الشهر التالي", en: "Next month", fr: "Mois suivant" })} className="grid size-9 place-items-center border border-rule hover:border-ink">
            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed border-collapse">
            <thead>
              <tr>
                {weekdayNames.map((w, i) => (
                  <th key={i} scope="col" className={`py-2 text-[12px] font-bold uppercase tracking-wider ${i === 5 ? "text-muted/60" : "text-muted"}`}>{w}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {view.weeks.map((week) => (
                <tr key={week[0].key}>
                  {week.map((d) => {
                    const tip = [
                      d.hits ? `${d.hits} activities` : "",
                      d.lessons.length ? `Completed: ${d.lessons.join(", ")}` : "",
                      ...d.due.map((x) => `Due: ${x.title}${x.done ? " ✓" : ""}`),
                      d.planDone ? `${d.planDone} plan tasks ticked` : "",
                    ].filter(Boolean).join("\n");
                    return (
                      <td key={d.key} title={tip || undefined} className={`h-24 border border-rule p-1.5 align-top ${d.inMonth ? heat(d.hits, d.lessons.length) : "bg-panel/60"}`}>
                        <div className="flex items-start justify-between">
                          <span className={`grid size-7 place-items-center text-[13px] font-bold ${d.isToday ? "bg-ink text-sun" : d.inMonth ? "text-ink" : "text-muted/60"}`} dir="ltr">
                            {Number(d.key.slice(8))}
                          </span>
                          {d.planDone > 0 && <span className="bg-ink px-1 text-[10px] font-bold text-sun" dir="ltr">✓{d.planDone}</span>}
                        </div>
                        <div className="mt-1 space-y-0.5">
                          {d.lessons.slice(0, 2).map((l) => (
                            <span key={l} className="block truncate bg-brand-soft px-1 text-[10.5px] font-bold text-brand-dark" lang="en">{l} ✓</span>
                          ))}
                          {d.due.slice(0, 2).map((x) => (
                            <span key={x.title} className={`flex items-center gap-0.5 truncate px-1 text-[10.5px] font-bold ${x.done ? "bg-panel text-muted line-through" : "bg-danger-soft text-danger"}`}>
                              <Flag className="size-2.5 shrink-0" aria-hidden />
                              {x.title}
                            </span>
                          ))}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-4 border-t border-rule px-4 py-2.5 text-[12px] font-semibold text-muted">
          <span className="flex items-center gap-1.5"><span className="size-3 border border-rule bg-sun-soft" />{t({ ar: "نشاط قليل", en: "Light", fr: "Léger" })}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 bg-sun" />{t({ ar: "نشاط كبير", en: "Strong", fr: "Fort" })}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 bg-brand-soft" />{t({ ar: "درس مكتمل", en: "Lesson done", fr: "Leçon faite" })}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 bg-danger-soft" />{t({ ar: "آجال الأستاذ", en: "Teacher deadline", fr: "Échéance" })}</span>
        </div>
      </section>
    </div>
  );
}
