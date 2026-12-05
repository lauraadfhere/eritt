"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { pick } from "@/lib/content/types";
import { gradeReview } from "@/lib/actions/learn";
import { buttonClass } from "@/components/ui";
import { ListenButton } from "./Exercises";

type Card = { id: string; front: string; back: string; lessonId: string | null };

const copy = {
  reveal: { ar: "أظهر المعنى", en: "Show meaning", fr: "Voir le sens" },
  again: { ar: "مرة أخرى", en: "Again", fr: "À revoir" },
  hard: { ar: "صعب", en: "Hard", fr: "Difficile" },
  good: { ar: "جيد", en: "Good", fr: "Bien" },
  easy: { ar: "سهل", en: "Easy", fr: "Facile" },
  done: { ar: "انتهت مراجعة اليوم. أحسنت!", en: "Today's review is done. Well done!", fr: "Révision du jour terminée. Bravo !" },
  left: { ar: "متبقية", en: "left", fr: "restantes" },
  recall: { ar: "تذكّر المعنى قبل أن تكشفه.", en: "Recall the meaning before you reveal it.", fr: "Rappelez-vous le sens avant de le voir." },
};

export function ReviewDeck({ cards }: { cards: Card[] }) {
  const locale = useLocale();
  const t = (v: (typeof copy)[keyof typeof copy]) => pick(locale, v);
  const [queue, setQueue] = useState(cards);
  const [shown, setShown] = useState(false);
  const [pending, start] = useTransition();
  const card = queue[0];

  if (!card) return <p className="border border-rule bg-brand-soft px-5 py-8 text-center text-[16px] font-semibold">{t(copy.done)}</p>;

  const grade = (q: 0 | 1 | 2 | 3) =>
    start(async () => {
      await gradeReview(card.id, q);
      setShown(false);
      // "Again" brings the card back at the end of today's session.
      setQueue((prev) => (q === 0 ? [...prev.slice(1), prev[0]] : prev.slice(1)));
    });

  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-2 text-[13px] text-muted">
        {queue.length} {t(copy.left)} · {card.lessonId}
      </p>
      <div className="border border-rule bg-white">
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
          <p className="text-[28px] leading-tight font-semibold" lang="en" dir="ltr">
            {card.front}
          </p>
          <ListenButton text={card.front.split("/")[0]} />
          {shown ? (
            <p className="step-enter text-[20px] text-brand-dark" lang={/[\u0600-\u06FF]/.test(card.back) ? "ar" : "fr"}>
              {card.back}
            </p>
          ) : (
            <p className="text-[13px] text-muted">{t(copy.recall)}</p>
          )}
        </div>
        <div className="border-t border-rule bg-panel p-3">
          {!shown ? (
            <button type="button" className={`w-full ${buttonClass("dark")}`} onClick={() => setShown(true)}>
              {t(copy.reveal)}
            </button>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {([0, 1, 2, 3] as const).map((q) => (
                <button key={q} type="button" disabled={pending} onClick={() => grade(q)} className={buttonClass(q === 0 ? "danger" : q === 3 ? "primary" : "secondary", "sm")}>
                  {t([copy.again, copy.hard, copy.good, copy.easy][q])}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
