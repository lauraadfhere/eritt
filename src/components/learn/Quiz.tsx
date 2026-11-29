"use client";

import { useState } from "react";
import { useLocale } from "next-intl";

export type QuizItem = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

export function Quiz({
  items,
  title,
}: {
  items: QuizItem[];
  title: string;
}) {
  const locale = useLocale();
  const l = (ar: string, en: string) => (locale === "en" ? en : ar);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const answered = Object.keys(checked).length;
  const correct = items.reduce(
    (total, item, index) => total + (checked[index] && picked[index] === item.answer ? 1 : 0),
    0,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-panel px-4 py-3 text-sm">
        <strong className="text-primary-dark">{title}</strong>
        <span className="text-muted">
          {answered} / {items.length} {l("تمت الإجابة", "answered")} · {correct}{" "}
          {l("صحيحة", "correct")}
        </span>
      </div>

      {items.map((item, index) => {
        const isChecked = Boolean(checked[index]);
        const choice = picked[index];
        return (
          <fieldset key={`${item.question}-${index}`} className="rounded-2xl border border-line bg-white p-5">
            <legend className="px-1 text-sm font-bold text-primary-dark">
              {index + 1}. {item.question}
            </legend>
            <div className="mt-3 grid gap-2">
              {item.options.map((option, optionIndex) => {
                const chosen = choice === optionIndex;
                const isAnswer = optionIndex === item.answer;
                let tone = "border-line";
                if (isChecked && isAnswer) tone = "border-green bg-green-light";
                else if (isChecked && chosen) tone = "border-red-300 bg-red-50";
                return (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition ${tone}`}
                    dir="ltr"
                  >
                    <input
                      type="radio"
                      name={`item-${index}`}
                      value={optionIndex}
                      checked={chosen}
                      disabled={isChecked}
                      onChange={() => setPicked((prev) => ({ ...prev, [index]: optionIndex }))}
                      className="accent-primary"
                    />
                    <span>{option}</span>
                    {isChecked && isAnswer && (
                      <span className="ms-auto text-xs font-bold text-green">{l("صحيح", "correct")}</span>
                    )}
                    {isChecked && chosen && !isAnswer && (
                      <span className="ms-auto text-xs font-bold text-red-600">{l("خطأ", "wrong")}</span>
                    )}
                  </label>
                );
              })}
            </div>

            {isChecked ? (
              <div
                role="status"
                className={`mt-3 rounded-lg px-3 py-2 text-sm leading-relaxed ${
                  choice === item.answer ? "bg-green-light text-green" : "bg-red-50 text-red-800"
                }`}
              >
                <p className="font-bold">
                  {choice === item.answer
                    ? l("إجابة صحيحة.", "That is correct.")
                    : l("الإجابة الصحيحة هي:", "The correct answer is:")}{" "}
                  {choice === item.answer ? "" : item.options[item.answer]}
                </p>
                <p className="mt-1">{item.explanation}</p>
              </div>
            ) : (
              <button
                type="button"
                disabled={choice === undefined}
                onClick={() => setChecked((prev) => ({ ...prev, [index]: true }))}
                className="mt-3 rounded-full border border-primary/30 px-4 py-1.5 text-xs font-bold text-primary-dark transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {l("تحقق من الإجابة", "Check the answer")}
              </button>
            )}
          </fieldset>
        );
      })}

      {answered === items.length && (
        <div className="rounded-2xl border border-primary/20 bg-primary-light p-5 text-sm">
          <p className="text-lg font-bold text-primary-dark">
            {l("النتيجة", "Score")}: {correct} / {items.length}
          </p>
          <p className="mt-1 text-muted">
            {correct === items.length
              ? l("ممتاز، أعد التمرين بعد يومين لتثبيت القاعدة.", "Excellent — repeat it in two days to fix the rule.")
              : l("راجع الشرح أسفل كل سؤال ثم أعد المحاولة.", "Read the explanation under each question, then try again.")}
          </p>
          <button
            type="button"
            onClick={() => {
              setPicked({});
              setChecked({});
            }}
            className="mt-4 rounded-full bg-primary px-5 py-2 text-xs font-bold text-white transition hover:bg-primary-dark"
          >
            {l("أعد المحاولة", "Try again")}
          </button>
        </div>
      )}
    </div>
  );
}
