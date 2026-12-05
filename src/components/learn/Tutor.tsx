"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { Send } from "lucide-react";
import { pick } from "@/lib/content/types";
import { tutorOpening, tutorReply, type Turn } from "@/lib/actions/tutor";
import { buttonClass } from "@/components/ui";
import { ListenButton } from "./Exercises";

const copy = {
  you: { ar: "أنت", en: "You", fr: "Vous" },
  partner: { ar: "الشريك", en: "Partner", fr: "Partenaire" },
  placeholder: { ar: "اكتب ردك بالإنجليزية…", en: "Type your reply in English…", fr: "Votre réponse en anglais…" },
  send: { ar: "أرسل", en: "Send", fr: "Envoyer" },
  restart: { ar: "ابدأ من جديد", en: "Start again", fr: "Recommencer" },
  correction: { ar: "تصحيح واحد", en: "One correction", fr: "Une correction" },
  thinking: { ar: "يكتب…", en: "Typing…", fr: "Écrit…" },
  ai: { ar: "ذكاء اصطناعي، قد يخطئ", en: "AI, may make mistakes", fr: "IA, peut se tromper" },
  scripted: { ar: "شريك مبرمج من حوار الدرس", en: "Scripted partner from the lesson dialogue", fr: "Partenaire scénarisé d'après le dialogue" },
};

export function Tutor({ lessonId }: { lessonId: string }) {
  const locale = useLocale();
  const t = (v: (typeof copy)[keyof typeof copy]) => pick(locale, v);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [correction, setCorrection] = useState<string>();
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState<"ai" | "scripted">("scripted");
  const [pending, start] = useTransition();
  const endRef = useRef<HTMLDivElement>(null);

  const reset = () =>
    start(async () => {
      const first = await tutorOpening(lessonId);
      setTurns([{ role: "partner", text: first.text }]);
      setCorrection(undefined);
      setDone(false);
    });

  useEffect(reset, [lessonId]);
  useEffect(() => endRef.current?.scrollIntoView({ block: "nearest" }), [turns, pending]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || done) return;
    const next: Turn[] = [...turns, { role: "learner", text }];
    setTurns(next);
    setDraft("");
    start(async () => {
      const r = await tutorReply(lessonId, next);
      setMode(r.mode);
      setTurns((prev) => [...prev, { role: "partner", text: r.text }]);
      if (r.done) {
        setDone(true);
        setCorrection(r.correction);
      }
    });
  };

  return (
    <div className="border border-rule bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-rule bg-panel-head px-4 py-2 text-[12px] text-muted">
        <span>{mode === "ai" ? t(copy.ai) : t(copy.scripted)}</span>
        <button type="button" onClick={reset} className="text-link hover:underline">
          {t(copy.restart)}
        </button>
      </div>
      <ol className="max-h-[52vh] min-h-64 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {turns.map((m, i) => (
          <li key={i} className={`flex ${m.role === "learner" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] px-3 py-2 text-[15px] ${m.role === "learner" ? "bg-chrome text-white" : "bg-panel"}`} lang="en" dir="ltr">
              <p className="mb-0.5 text-[11px] opacity-70">{m.role === "learner" ? t(copy.you) : t(copy.partner)}</p>
              <div className="flex items-start gap-1">
                <p>{m.text}</p>
                {m.role === "partner" && <ListenButton text={m.text} />}
              </div>
            </div>
          </li>
        ))}
        {pending && <li className="text-[13px] text-muted">{t(copy.thinking)}</li>}
        {correction && (
          <li className="border border-[#b4d9c3] bg-brand-soft px-3 py-2 text-[14px]">
            <p className="font-semibold">{t(copy.correction)}</p>
            <p>{correction}</p>
          </li>
        )}
        <div ref={endRef} />
      </ol>
      <form onSubmit={send} className="flex border-t border-rule">
        <label htmlFor="tutor-input" className="sr-only">
          {t(copy.placeholder)}
        </label>
        <input
          id="tutor-input"
          dir="ltr"
          lang="en"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={done}
          maxLength={400}
          placeholder={t(copy.placeholder)}
          className="min-h-12 min-w-0 flex-1 px-4 text-[15px] outline-none disabled:bg-panel"
        />
        <button type="submit" disabled={done || pending || !draft.trim()} className={`${buttonClass("primary")} rounded-none`}>
          <Send className="size-4 rtl:-scale-x-100" aria-hidden />
          {t(copy.send)}
        </button>
      </form>
    </div>
  );
}
