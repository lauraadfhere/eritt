"use client";

import { useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Check, ChevronRight, Mic, RotateCcw, Square } from "lucide-react";
import { pick } from "@/lib/content/types";
import { ListenButton } from "./Exercises";
import { MicCheck } from "./MicCheck";
import { createRecognizer, scorePronunciation, speechRecognitionSupported } from "./speech";

const copy = {
  intro: {
    ar: "تدرّب على النطق: استمع إلى العبارة ثم قلها بنفسك، وسيقارن محرك الكلام ما سمعه بالعبارة.",
    en: "Speaking practice: listen to the phrase, then say it yourself — the speech engine compares what it heard to the target.",
    fr: "Entraînement à l'oral : écoutez la phrase puis répétez-la — le moteur compare ce qu'il entend à la cible.",
  },
  begin: { ar: "ابدأ تدريب النطق", en: "Start speaking practice", fr: "Commencer l'oral" },
  phraseOf: { ar: "العبارة", en: "Phrase", fr: "Phrase" },
  sayIt: { ar: "قلها الآن:", en: "Now say it:", fr: "Dites maintenant :" },
  record: { ar: "سجّل", en: "Record", fr: "Enregistrer" },
  stop: { ar: "إيقاف", en: "Stop", fr: "Arrêter" },
  heard: { ar: "سمعتُ:", en: "I heard:", fr: "J'ai entendu :" },
  excellent: { ar: "ممتاز!", en: "Excellent!", fr: "Excellent !" },
  good: { ar: "جيد — تقدّم أو أعد المحاولة.", en: "Good — move on or retry.", fr: "Bien — continuez ou réessayez." },
  retry: { ar: "حاول مجدداً — استمع ثم كرّر.", en: "Try again — listen, then repeat.", fr: "Réessayez — écoutez puis répétez." },
  tryAgain: { ar: "أعد المحاولة", en: "Try again", fr: "Réessayer" },
  next: { ar: "التالية", en: "Next", fr: "Suivante" },
  finish: { ar: "أنهيت التدريب — أحسنت!", en: "Practice complete — well done!", fr: "Exercice terminé — bravo !" },
  restart: { ar: "أعد التدريب", en: "Restart practice", fr: "Recommencer" },
  noSpeech: {
    ar: "التعرّف على الكلام غير متاح في هذا المتصفح — جرّب Chrome أو Edge.",
    en: "Speech recognition isn’t available in this browser — try Chrome or Edge.",
    fr: "La reconnaissance vocale n'est pas disponible — essayez Chrome ou Edge.",
  },
};

export function PronunciationTrainer({ phrases }: { phrases: string[] }) {
  const locale = useLocale();
  const t = (v: (typeof copy)[keyof typeof copy]) => pick(locale, v);
  const list = phrases.slice(0, 8);
  const recRef = useRef<ReturnType<typeof createRecognizer>>(null);
  const [stage, setStage] = useState<"idle" | "check" | "practice" | "done">("idle");
  const [i, setI] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [score, setScore] = useState<number | null>(null);

  const target = list[i] ?? "";
  const supported = speechRecognitionSupported();

  function toggle() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = createRecognizer();
    if (!rec) return;
    rec.onresult = (e) => setHeard(Array.from(e.results).map((r) => r[0].transcript).join(" "));
    rec.onend = () => {
      setListening(false);
      setHeard((h) => {
        if (h.trim()) setScore(scorePronunciation(target, h));
        return h;
      });
    };
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setHeard("");
    setScore(null);
    rec.start();
    setListening(true);
  }

  function go(n: number) {
    recRef.current?.stop();
    setI(n);
    setHeard("");
    setScore(null);
    setListening(false);
    if (n >= list.length) setStage("done");
  }

  const verdict = score === null ? null : score >= 85 ? copy.excellent : score >= 60 ? copy.good : copy.retry;
  const verdictTone = score === null ? "" : score >= 85 ? "text-ink bg-sun-soft border-ink/30" : score >= 60 ? "text-link bg-info-soft border-link/30" : "text-warn bg-warn-soft border-warn/40";

  return (
    <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
      {stage === "idle" && (
        <div className="flex flex-col items-start gap-4">
          <p className="text-[14px] leading-relaxed text-text">{t(copy.intro)}</p>
          {!supported && <p className="rounded-lg bg-warn-soft px-3 py-2 text-[13px] font-semibold text-warn">{t(copy.noSpeech)}</p>}
          <button
            type="button"
            onClick={() => setStage("check")}
            className="inline-flex items-center gap-2 rounded-md bg-ink px-5 py-2.5 text-[14px] font-bold text-sun transition hover:bg-[#2a2a2a]"
          >
            <Mic className="size-4" aria-hidden />
            {t(copy.begin)}
          </button>
        </div>
      )}

      {stage === "practice" && (
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12.5px] font-bold uppercase tracking-widest text-muted">
              {t(copy.phraseOf)} {Math.min(i + 1, list.length)} / {list.length}
            </p>
            <div className="flex gap-1" aria-hidden>
              {list.map((_, j) => (
                <span key={j} className={`size-1.5 rounded-full ${j < i ? "bg-sun" : j === i ? "bg-ink" : "bg-line"}`} />
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-start gap-2" lang="en" dir="ltr">
            <p className="flex-1 font-display text-xl font-bold leading-snug text-ink">{target}</p>
            <ListenButton text={target} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-pressed={listening}
              className={`inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-[14px] font-bold transition ${
                listening ? "bg-danger text-white hover:opacity-90" : "bg-link text-white hover:opacity-90"
              }`}
            >
              {listening ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
              {listening ? t(copy.stop) : `${t(copy.sayIt)} ${t(copy.record)}`}
            </button>
            {score !== null && (
              <>
                <button type="button" onClick={toggle} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-link hover:underline">
                  <RotateCcw className="size-3.5" aria-hidden />
                  {t(copy.tryAgain)}
                </button>
                <button type="button" onClick={() => go(i + 1)} className="ms-auto inline-flex items-center gap-1 rounded-md bg-ink px-4 py-2 text-[13px] font-bold text-sun transition hover:bg-[#2a2a2a]">
                  {t(copy.next)}
                  <ChevronRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
                </button>
              </>
            )}
            {score === null && i + 1 < list.length && (
              <button type="button" onClick={() => go(i + 1)} className="ms-auto text-[13px] font-semibold text-muted hover:text-ink">
                {t(copy.next)} →
              </button>
            )}
          </div>
          {heard.trim() && (
            <p className="mt-4 rounded-lg border border-line bg-panel/60 px-3.5 py-2.5 text-[13.5px] text-text" lang="en" dir="ltr">
              <span className="font-semibold text-muted">{t(copy.heard)} </span>
              {heard}
            </p>
          )}
          {verdict && (
            <p className={`mt-3 inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-[13.5px] font-bold ${verdictTone}`}>
              {score! >= 60 && <Check className="size-4" aria-hidden />}
              {score}% — {t(verdict)}
            </p>
          )}
        </div>
      )}

      {stage === "done" && (
        <div className="flex flex-col items-start gap-3">
          <p className="font-display text-lg font-bold text-ink">{t(copy.finish)}</p>
          <button
            type="button"
            onClick={() => {
              go(0);
              setStage("practice");
            }}
            className="inline-flex items-center gap-2 rounded-md border border-ink px-4 py-2 text-[13px] font-bold text-ink transition hover:bg-ink hover:text-sun"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            {t(copy.restart)}
          </button>
        </div>
      )}

      {stage === "check" && <MicCheck onCancel={() => setStage("idle")} onReady={() => setStage("practice")} />}
    </div>
  );
}
