"use client";

import { useRef, useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { Check, Mic, Square, Volume2, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/content/types";
import type { CheckItem } from "@/lib/library";
import { matches } from "@/lib/learn/check";
import { submitWork } from "@/lib/actions/learn";
import { buttonClass } from "@/components/ui";
import { InlineMarkdown } from "./Markdown";
import { L } from "./labels";
import { createRecognizer, speak } from "./speech";

export function ListenButton({ text, slow = false, label }: { text: string; slow?: boolean; label?: string }) {
  const locale = useLocale();
  return (
    <button
      type="button"
      onClick={() => speak(text, slow)}
      className="inline-flex size-8 shrink-0 items-center justify-center text-link hover:bg-info-soft"
      aria-label={`${label ?? pick(locale, L.listen)}: ${text}`}
      title={pick(locale, L.listen)}
    >
      <Volume2 className="size-4" aria-hidden />
    </button>
  );
}

// Guided practice: instant client-side feedback (the exit check is server-scored).
export function PracticeList({ items }: { items: CheckItem[] }) {
  const locale = useLocale();
  const t = (v: (typeof L)[keyof typeof L]) => pick(locale, v);
  const [typed, setTyped] = useState<string[]>(items.map(() => ""));
  const [state, setState] = useState<("idle" | "right" | "wrong" | "shown")[]>(items.map(() => "idle"));

  const set = (i: number, s: (typeof state)[number]) => setState((prev) => prev.map((p, j) => (j === i ? s : p)));

  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={i} className="border border-rule bg-white p-4">
          <p className="text-[15px] leading-relaxed" lang="en" dir="ltr">
            <span className="me-2 font-semibold text-muted">{i + 1}.</span>
            <InlineMarkdown text={item.prompt} />
          </p>
          <form
            className="mt-3 flex flex-wrap items-stretch gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              set(i, matches(typed[i], item.answer) ? "right" : "wrong");
            }}
          >
            <label className="sr-only" htmlFor={`p-${i}`}>
              {t(L.yourAnswer)}
            </label>
            <input
              id={`p-${i}`}
              dir="ltr"
              lang="en"
              value={typed[i]}
              onChange={(e) => {
                const v = e.target.value;
                setTyped((prev) => prev.map((p, j) => (j === i ? v : p)));
                if (state[i] === "wrong") set(i, "idle");
              }}
              autoComplete="off"
              spellCheck={false}
              className="min-h-10 min-w-0 flex-1 border border-[#b5b5b5] px-3 text-[15px] outline-none focus:border-text"
            />
            <button type="submit" className={buttonClass("dark", "sm")}>
              {t(L.check)}
            </button>
            {item.answer && (
              <button type="button" onClick={() => set(i, "shown")} className={buttonClass("ghost", "sm")}>
                {t(L.show)}
              </button>
            )}
          </form>
          <p aria-live="polite" className="mt-2 min-h-5 text-[13px]">
            {state[i] === "right" && (
              <span className="inline-flex items-center gap-1 font-semibold text-brand-dark">
                <Check className="size-4" aria-hidden /> {t(L.right)}
              </span>
            )}
            {state[i] === "wrong" && (
              <span className="inline-flex items-center gap-1 font-semibold text-danger">
                <X className="size-4" aria-hidden /> {t(L.tryAgain)}
              </span>
            )}
            {state[i] === "shown" && (
              <span className="text-muted">
                {t(L.answer)}:{" "}
                <span className="font-semibold text-text" dir="ltr" lang="en">
                  {item.answer}
                </span>
              </span>
            )}
            {!item.answer && state[i] === "idle" && <span className="text-muted">{t(L.openTask)}</span>}
          </p>
        </li>
      ))}
    </ol>
  );
}

function SendBar({ lessonId, kind, text, signedIn }: { lessonId: string; kind: "output" | "speaking"; text: string; signedIn: boolean }) {
  const locale = useLocale();
  const t = (v: (typeof L)[keyof typeof L]) => pick(locale, v);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string>("");

  if (!signedIn) {
    return (
      <p className="text-[13px] text-muted">
        {t(L.guestSave)}{" "}
        <Link href="/register" className="font-semibold text-link underline">
          {t(L.register)}
        </Link>
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        className={buttonClass("primary", "sm")}
        onClick={() =>
          start(async () => {
            const res = await submitWork(lessonId, kind, text);
            setMsg(res.ok ? t(L.sent) : res.reason === "empty" ? t(L.empty) : t(L.guestSave));
          })
        }
      >
        {pending ? t(L.sending) : t(L.send)}
      </button>
      <p aria-live="polite" className="text-[13px] text-muted">
        {msg}
      </p>
    </div>
  );
}

export function WritingTask({ lessonId, signedIn }: { lessonId: string; signedIn: boolean }) {
  const locale = useLocale();
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <label className="sr-only" htmlFor="output-task">
        {pick(locale, L.writeHere)}
      </label>
      <textarea
        id="output-task"
        dir="ltr"
        lang="en"
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={pick(locale, L.writeHere)}
        className="block w-full border border-[#b5b5b5] bg-white px-3 py-2 text-[15px] outline-none focus:border-text"
      />
      <SendBar lessonId={lessonId} kind="output" text={text} signedIn={signedIn} />
    </div>
  );
}

export function SpeakingTask({ lessonId, signedIn }: { lessonId: string; signedIn: boolean }) {
  const locale = useLocale();
  const t = (v: (typeof L)[keyof typeof L]) => pick(locale, v);
  const recRef = useRef<ReturnType<typeof createRecognizer>>(null);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [transcript, setTranscript] = useState("");

  function toggle() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = createRecognizer();
    if (!rec) {
      setSupported(false);
      return;
    }
    rec.onresult = (e) => setTranscript(Array.from(e.results).map((r) => r[0].transcript).join(" "));
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setTranscript("");
    rec.start();
    setListening(true);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={toggle} className={buttonClass(listening ? "danger" : "dark")} aria-pressed={listening}>
          {listening ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
          {listening ? t(L.stop) : t(L.record)}
        </button>
        <p className="text-[12px] text-muted">{t(L.voiceNote)}</p>
      </div>
      {!supported && <p className="text-[13px] text-warn">{t(L.noSpeech)}</p>}
      <label className="block text-[13px] font-medium text-muted">
        {t(L.heard)}
        <textarea
          dir="ltr"
          lang="en"
          rows={3}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="mt-1 block w-full border border-[#b5b5b5] bg-white px-3 py-2 text-[15px] text-text outline-none focus:border-text"
        />
      </label>
      <SendBar lessonId={lessonId} kind="speaking" text={transcript} signedIn={signedIn} />
    </div>
  );
}
