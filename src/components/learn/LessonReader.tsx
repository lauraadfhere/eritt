"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Pause, Play, Square, Turtle } from "lucide-react";
import { pick } from "@/lib/content/types";
import type { Lesson } from "@/lib/library";

const copy = {
  listen: { ar: "استمع للدرس", en: "Listen to the lesson", fr: "Écouter la leçon" },
  pause: { ar: "إيقاف مؤقت", en: "Pause", fr: "Pause" },
  resume: { ar: "استئناف", en: "Resume", fr: "Reprendre" },
  stop: { ar: "إيقاف", en: "Stop", fr: "Arrêter" },
  slow: { ar: "بطيء", en: "Slow", fr: "Lent" },
  reading: { ar: "يقرأ الآن", en: "Reading now", fr: "Lecture en cours" },
  unsupported: {
    ar: "المتصفح لا يدعم القراءة الصوتية.",
    en: "This browser does not support spoken reading.",
    fr: "Ce navigateur ne prend pas en charge la lecture vocale.",
  },
};

// Reads the whole lesson aloud with the browser speech engine: title,
// objectives, vocabulary and the dialogue. Nothing leaves the device.
export function LessonReader({ lesson, slow = false }: { lesson: Lesson; slow?: boolean }) {
  const locale = useLocale();
  const t = (v: (typeof copy)[keyof typeof copy]) => pick(locale, v);
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [rate, setRate] = useState(slow ? 0.75 : 0.95);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const count = useRef(0);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function lines() {
    const out = [`Lesson ${lesson.id.replace("L", "number ")}. ${lesson.title}.`];
    for (const objective of lesson.objectives) out.push(`Objective: ${objective}`);
    if (lesson.vocabulary.length) {
      out.push("Vocabulary.");
      for (const row of lesson.vocabulary) out.push(row.en);
    }
    for (const line of lesson.dialogue) out.push(`${line.speaker}: ${line.line}`);
    return out;
  }

  function play() {
    window.speechSynthesis.cancel();
    const queue = lines();
    count.current = queue.length;
    setState("playing");
    for (const text of queue) {
      const u = new SpeechSynthesisUtterance(text.replace(/\*+/g, ""));
      u.lang = "en-GB";
      u.rate = rate;
      u.onend = () => {
        count.current -= 1;
        if (count.current <= 0) setState("idle");
      };
      window.speechSynthesis.speak(u);
    }
  }

  function toggle() {
    if (state === "idle") return play();
    if (state === "paused") {
      window.speechSynthesis.resume();
      setState("playing");
    } else {
      window.speechSynthesis.pause();
      setState("paused");
    }
  }

  function stop() {
    window.speechSynthesis.cancel();
    setState("idle");
  }

  if (!supported) {
    return <p className="text-xs text-muted">{t(copy.unsupported)}</p>;
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-md bg-ink px-2 py-2 text-white shadow-sm">
      <button
        type="button"
        onClick={toggle}
        className="inline-flex items-center gap-2 rounded-sm bg-sun px-3 py-1.5 text-[13px] font-bold text-ink transition hover:bg-sun-deep"
      >
        {state === "playing" ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        {state === "paused" ? t(copy.resume) : state === "playing" ? t(copy.pause) : t(copy.listen)}
      </button>
      {state !== "idle" && (
        <button
          type="button"
          onClick={stop}
          aria-label={t(copy.stop)}
          className="grid size-8 place-items-center rounded-sm text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <Square className="size-3.5" aria-hidden />
        </button>
      )}
      <button
        type="button"
        onClick={() => setRate((r) => (r < 0.9 ? 0.95 : 0.75))}
        aria-pressed={rate < 0.9}
        className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-[12px] font-semibold transition ${
          rate < 0.9 ? "bg-sun text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"
        }`}
      >
        <Turtle className="size-4" aria-hidden />
        {t(copy.slow)}
      </button>
      {state !== "idle" && <span className="pe-1 text-[11px] font-medium text-white/60">{t(copy.reading)}…</span>}
    </div>
  );
}
