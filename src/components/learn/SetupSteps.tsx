import { getLocale } from "next-intl/server";
import { Check } from "lucide-react";
import { pick } from "@/lib/content/types";

const steps = [
  { ar: "عنك", en: "About you", fr: "Vous" },
  { ar: "تحديد المستوى", en: "Placement", fr: "Niveau" },
  { ar: "النتيجة", en: "Result", fr: "Résultat" },
  { ar: "طريقة التعلّم", en: "Learning mode", fr: "Mode" },
];

export async function SetupSteps({ current }: { current: number }) {
  const locale = await getLocale();
  return (
    <ol className="flex w-full items-start" aria-label={pick(locale, { ar: "خطوات الإعداد", en: "Setup steps", fr: "Étapes" })}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.en} aria-current={active ? "step" : undefined} className="flex min-w-0 flex-1 items-start">
            <div className="flex flex-col items-center gap-2">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-full border-2 text-[14px] font-bold transition ${
                  done
                    ? "border-sun bg-sun text-ink"
                    : active
                      ? "border-ink bg-ink text-sun"
                      : "border-line bg-white text-muted"
                }`}
              >
                {done ? <Check className="size-4" aria-hidden /> : i + 1}
              </span>
              <span className={`max-w-[9ch] text-center text-[11.5px] font-semibold leading-tight ${active ? "text-ink" : "text-muted"}`}>
                {pick(locale, s)}
              </span>
            </div>
            {i < steps.length - 1 && (
              <span aria-hidden className={`mx-1 mt-[17px] h-0.5 min-w-3 flex-1 rounded-full ${i < current ? "bg-sun" : "bg-line"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
