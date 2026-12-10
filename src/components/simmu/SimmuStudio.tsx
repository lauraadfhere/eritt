"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, CircleAlert, Ear,
  Loader2, Mic, Play, RotateCcw, Sparkles, Square, Trash2, Volume2,
} from "lucide-react";
import { createRecognizer, ensureMic, scorePronunciation, speak } from "@/components/learn/speech";
import { simmuFeedback, simmuSessionSummary } from "@/lib/actions/simmu";
import type { CoachFeedback, SessionSummary } from "@/lib/ai/nvidia";

export type StudioPhrase = { id: string; text: string; hint: string };
export type StudioCat = { slug: string; label: string; minutes: number; phrases: StudioPhrase[] };
export type ShadowSet = { title: string; meta: string; videoUrl: string | null; phrases: StudioPhrase[] };
export type Pair = { a: string; b: string; sounds: string };

type Stage = "idle" | "recording" | "recorded" | "processing" | "feedback" | "mic-error";
type Progress = { attempts: number; minutes: number; best: number; done: string[] };

const LS_KEY = "simmu-progress";
const loadProgress = (): Progress => {
  try { return { attempts: 0, minutes: 0, best: 0, done: [], ...(JSON.parse(localStorage.getItem(LS_KEY) ?? "{}") as Partial<Progress>) }; } catch { return { attempts: 0, minutes: 0, best: 0, done: [] }; }
};

export function SimmuStudio({
  cats, shadow, pairs, level, locale, labels, initialCat,
}: {
  cats: StudioCat[];
  shadow: ShadowSet;
  pairs: Pair[];
  level: string;
  locale: "en" | "fr" | "ar";
  labels: Record<string, string>;
  initialCat?: string;
}) {
  const [catSlug, setCatSlug] = useState(
    initialCat && (initialCat === "shadow" || cats.some((c) => c.slug === initialCat)) ? initialCat : cats[0]?.slug ?? "",
  );
  const [mode, setMode] = useState<"practice" | "ear">("practice");
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState<Stage>("idle");
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [heard, setHeard] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<CoachFeedback | null>(null);
  const [missedWords, setMissedWords] = useState<string[]>([]);
  const [progress, setProgress] = useState<Progress>({ attempts: 0, minutes: 0, best: 0, done: [] });
  const [earIdx, setEarIdx] = useState(0);
  const [earPick, setEarPick] = useState<string | null>(null);
  const [earScore, setEarScore] = useState({ ok: 0, total: 0 });
  const [sessionTries, setSessionTries] = useState<{ target: string; score: number }[]>([]);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [summarizing, setSummarizing] = useState(false);

  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recogRef = useRef<ReturnType<typeof createRecognizer>>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const heardRef = useRef("");

  const cat = cats.find((c) => c.slug === catSlug) ?? cats[0];
  const isShadow = catSlug === "shadow";
  const phrases = isShadow ? shadow.phrases : cat.phrases;
  const phrase = phrases[Math.min(idx, phrases.length - 1)];
  const pair = pairs[earIdx % pairs.length];

  useEffect(() => {
    setProgress(loadProgress());
    return () => { streamRef.current?.getTracks().forEach((t) => t.stop()); };
  }, []);

  const bumpProgress = useCallback((patch: Partial<Progress>) => {
    setProgress((cur) => {
      const next = { ...cur, ...patch };
      try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    });
  }, []);

  const switchCat = (slug: string) => { setCatSlug(slug); resetAttempt(); setIdx(0); };
  const resetAttempt = () => {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    setBlobUrl(null); setHeard(""); setScore(null); setFeedback(null); setMissedWords([]); setStage("idle");
  };

  const startRecording = async () => {
    if (!(await ensureMic())) { setStage("mic-error"); return; }
    resetAttempt();
    heardRef.current = "";
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const rec = new MediaRecorder(stream);
    recRef.current = rec;
    chunksRef.current = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
    rec.onstop = () => {
      const url = URL.createObjectURL(new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" }));
      setBlobUrl(url);
      stream.getTracks().forEach((t) => t.stop());
      finishAttempt();
    };
    rec.start();
    const recog = createRecognizer();
    recogRef.current = recog;
    if (recog) {
      recog.onresult = (e) => {
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript + " ";
        heardRef.current = text.trim();
        setHeard(heardRef.current);
      };
      recog.onerror = () => undefined;
      try { recog.start(); } catch { /* already running */ }
    }
    setStage("recording");
  };

  const stopRecording = () => {
    recogRef.current?.stop();
    if (recRef.current?.state === "recording") recRef.current.stop();
  };

  const finishAttempt = async () => {
    setStage("processing");
    await new Promise((r) => setTimeout(r, 350)); // let the recognizer flush finals
    const finalHeard = heardRef.current;
    const s = scorePronunciation(phrase.text, finalHeard || " ");
    setScore(s);
    const targetWords = phrase.text.toLowerCase().replace(/[^a-z'\s]/g, "").split(/\s+/);
    const heardWords = new Set((finalHeard || "").toLowerCase().replace(/[^a-z'\s]/g, "").split(/\s+/));
    const missed = targetWords.filter((w) => w && !heardWords.has(w));
    setMissedWords(missed);
    const fb = await simmuFeedback({ targetText: phrase.text, recognizedText: finalHeard, matchPercent: s, missedWords: missed, level, locale });
    setFeedback(fb);
    setStage("feedback");
    setSessionTries((t) => [...t, { target: phrase.text, score: s }]);
    bumpProgress({
      attempts: progress.attempts + 1,
      minutes: progress.minutes + 1,
      best: Math.max(progress.best, s),
      done: s >= 60 && !progress.done.includes(phrase.id) ? [...progress.done, phrase.id] : progress.done,
    });
  };

  const pairButtons = [...new Set([pair.a, pair.b])].sort();

  const compare = () => {
    speak(phrase.text);
    if (blobUrl) {
      const delay = phrase.text.split(/\s+/).length * 450 + 800;
      setTimeout(() => { audioRef.current?.play().catch(() => undefined); }, delay);
    }
  };

  const earTest = (pick: string) => {
    setEarPick(pick);
    const ok = pick === pair.a;
    setEarScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
    setTimeout(() => { setEarPick(null); setEarIdx((i) => i + 1); }, 900);
  };

  const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40";
  const stageChip = {
    idle: labels.stIdle, recording: labels.stRecording, recorded: labels.stRecorded,
    processing: labels.stProcessing, feedback: labels.stFeedback, "mic-error": labels.stMicError,
  }[stage];

  return (
    <div className="overflow-hidden rounded-2xl border border-rule bg-white shadow-sm">
      {/* Category tabs */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-rule bg-panel/50 p-3">
        {cats.map((c) => (
          <button key={c.slug} onClick={() => switchCat(c.slug)}
            className={`h-9 shrink-0 rounded-full px-4 text-[12px] font-bold transition ${c.slug === catSlug ? "bg-ink text-sun shadow-sm" : "bg-white text-ink/60 ring-1 ring-rule hover:text-ink"}`}>
            {c.label}
          </button>
        ))}
        <button onClick={() => switchCat("shadow")}
          className={`h-9 shrink-0 rounded-full px-4 text-[12px] font-bold transition ${isShadow ? "bg-ink text-sun shadow-sm" : "bg-sun text-ink ring-1 ring-ink/15 hover:bg-[#f2d400]"}`}>
          🎬 {labels.shadowTab}
        </button>
        <button onClick={() => setMode(mode === "ear" ? "practice" : "ear")}
          className={`ms-auto h-9 shrink-0 rounded-full px-4 text-[12px] font-bold transition ${mode === "ear" ? "bg-link text-white" : "bg-white text-ink/60 ring-1 ring-rule hover:text-ink"}`}>
          <span className="inline-flex items-center gap-1.5"><Ear className="size-4" aria-hidden />{labels.earTab}</span>
        </button>
      </div>

      {mode === "ear" ? (
        /* Minimal-pair ear test */
        <div className="p-6 text-center">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-link">{labels.earTitle}</p>
          <p className="mt-1 text-[14px] text-muted">{labels.earSub} <span dir="ltr" className="font-semibold text-ink">{pair.sounds}</span></p>
          <button onClick={() => speak(pair.a)}
            className="mx-auto mt-6 inline-flex h-14 items-center gap-3 rounded-2xl bg-ink px-8 text-[16px] font-black text-sun shadow-md transition hover:bg-[#2a2a2a]">
            <Volume2 className="size-5" aria-hidden />{labels.earListen}
          </button>
          <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3">
            {pairButtons.map((w) => {
              const picked = earPick === w;
              const correct = picked && w === pair.a;
              const wrong = picked && w !== pair.a;
              return (
                <button key={w} onClick={() => earTest(w)} disabled={earPick !== null}
                  className={`h-14 rounded-xl border-2 text-[18px] font-black transition ${correct ? "border-link bg-link/10 text-link" : wrong ? "border-red-400 bg-red-50 text-red-600" : "border-rule bg-white text-ink hover:border-ink/40"}`} dir="ltr">
                  {w}
                </button>
              );
            })}
          </div>
          <p className="mt-5 text-[13px] font-semibold text-muted">{labels.earScore}: <span className="text-ink">{earScore.ok}/{earScore.total}</span></p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1.5fr_1fr]">
          {/* Practice column */}
          <div className="p-6">
            {isShadow && (
              <div className="mb-5 flex items-center gap-4 overflow-hidden rounded-xl bg-ink p-4 text-sun">
                {shadow.videoUrl ? (
                  <video src={shadow.videoUrl} controls className="aspect-video w-full max-w-[220px] rounded-lg" />
                ) : (
                  <span className="grid aspect-video w-32 shrink-0 place-items-center rounded-lg bg-sun text-3xl" aria-hidden>🎬</span>
                )}
                <span>
                  <span className="block text-[14px] font-black">{shadow.title}</span>
                  <span className="mt-0.5 block text-[12px] text-sun/70">{shadow.meta}</span>
                </span>
              </div>
            )}

            {/* Phrase nav */}
            <div className="flex items-center justify-between gap-3">
              <button onClick={() => { setIdx((i) => Math.max(0, i - 1)); resetAttempt(); }} disabled={idx === 0}
                className="grid size-9 place-items-center rounded-full border border-rule text-ink/60 transition hover:border-ink/40 disabled:opacity-30" aria-label={labels.prev}>
                <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
              </button>
              <div className="flex items-center gap-1.5">
                {phrases.map((ph, i) => (
                  <button key={ph.id} onClick={() => { setIdx(i); resetAttempt(); }} aria-label={`${labels.phrase} ${i + 1}`}
                    className={`size-2.5 rounded-full transition ${i === idx ? "w-6 bg-ink" : progress.done.includes(ph.id) ? "bg-link" : "bg-ink/15 hover:bg-ink/30"}`} />
                ))}
              </div>
              <button onClick={() => { setIdx((i) => Math.min(phrases.length - 1, i + 1)); resetAttempt(); }} disabled={idx >= phrases.length - 1}
                className="grid size-9 place-items-center rounded-full border border-rule text-ink/60 transition hover:border-ink/40 disabled:opacity-30" aria-label={labels.next}>
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
              </button>
            </div>

            {/* Target phrase */}
            <div className="mt-5 rounded-xl border-2 border-sun bg-sun-soft p-5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">{labels.target}</p>
              <p className="mt-2 text-[clamp(1.15rem,3vw,1.5rem)] font-black leading-snug text-ink" dir="ltr" lang="en">
                {missedWords.length
                  ? phrase.text.split(/(\s+)/).map((tok, i) => {
                      const clean = tok.toLowerCase().replace(/[^a-z']/g, "");
                      return missedWords.includes(clean) ? (
                        <mark key={i} className="rounded bg-warn/30 px-0.5 underline decoration-warn decoration-2 underline-offset-4">{tok}</mark>
                      ) : (
                        <span key={i}>{tok}</span>
                      );
                    })
                  : `“${phrase.text}”`}
              </p>
              <p className="mt-2 text-[12px] font-medium text-ink/60">{phrase.hint}</p>
            </div>

            {/* Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button onClick={() => speak(phrase.text)} className={`${btn} bg-ink text-sun hover:bg-[#2a2a2a]`}>
                <Volume2 className="size-4" aria-hidden />{labels.listen}
              </button>
              <button onClick={() => speak(phrase.text, true)} className={`${btn} border border-rule bg-white text-ink hover:border-ink/40`}>
                🐢 {labels.slow}
              </button>
              {stage !== "recording" ? (
                <button onClick={startRecording} className={`${btn} bg-sun text-ink ring-2 ring-ink/80 hover:bg-[#f2d400]`}>
                  <Mic className="size-4" aria-hidden />{labels.record}
                </button>
              ) : (
                <button onClick={stopRecording} className={`${btn} animate-pulse bg-red-500 text-white hover:bg-red-600`}>
                  <Square className="size-4" aria-hidden />{labels.stop}
                </button>
              )}
            </div>

            {/* Recording playback + live transcript */}
            {(blobUrl || heard || stage === "recording") && (
              <div className="mt-5 space-y-3 rounded-xl border border-rule bg-panel/60 p-4">
                <div className="flex items-center justify-between text-[12px] font-bold">
                  <span className="text-muted">{stage === "recording" ? labels.listening : labels.youSaid}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 ring-1 ring-rule">{stageChip}</span>
                </div>
                <p className="min-h-5 text-[14px] font-medium text-ink" dir="ltr">{heard || "…"}</p>
                {blobUrl && (
                  <div className="flex flex-wrap items-center gap-2">
                    <audio ref={audioRef} src={blobUrl} className="hidden" />
                    <button onClick={() => audioRef.current?.play()} className={`${btn} h-9 border border-rule bg-white px-4 text-[12px] text-ink hover:border-ink/40`}>
                      <Play className="size-3.5" aria-hidden />{labels.playMine}
                    </button>
                    <button onClick={compare} className={`${btn} h-9 border border-rule bg-white px-4 text-[12px] text-ink hover:border-ink/40`}>
                      ⇄ {labels.compare}
                    </button>
                    <button onClick={resetAttempt} className={`${btn} h-9 px-4 text-[12px] text-muted hover:text-red-500`} aria-label={labels.del}>
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            )}

            {stage === "mic-error" && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-warn/40 bg-warn/10 p-4 text-[13px] text-ink">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                <span>{labels.micDenied}</span>
              </div>
            )}

            {stage === "processing" && (
              <div className="mt-4 flex items-center justify-center gap-2 text-[13px] font-semibold text-muted">
                <Loader2 className="size-4 animate-spin" aria-hidden />{labels.analyzing}
              </div>
            )}
          </div>

          {/* Feedback / progress column */}
          <div className="border-t border-rule bg-panel/40 p-6 lg:border-s lg:border-t-0">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-link">{labels.coachTitle}</p>
            {score !== null && (
              <div className="mt-3 flex items-center gap-3">
                <span className={`grid size-14 place-items-center rounded-2xl text-[18px] font-black ${score >= 85 ? "bg-ink text-sun" : score >= 60 ? "bg-sun text-ink" : "bg-white text-ink ring-2 ring-warn"}`}>{score}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                  <div className={`h-full rounded-full transition-all ${score >= 85 ? "bg-ink" : score >= 60 ? "bg-sun" : "bg-warn"}`} style={{ width: `${score}%` }} />
                </div>
              </div>
            )}

            {stage === "feedback" && feedback && (
              <div className="mt-4 space-y-3 text-[13px]">
                <p className="flex items-start gap-2 font-semibold text-ink"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />{feedback.understood}</p>
                {feedback.improvement && (
                  <div className="rounded-xl border border-sun bg-sun-soft p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink/50">{labels.focus} <span dir="ltr" className="text-ink">{feedback.improvement.target}</span></p>
                    <p className="mt-1 text-ink/90">{feedback.improvement.instruction}</p>
                  </div>
                )}
                <p className="flex items-start gap-2 text-muted"><ChevronRight className="mt-0.5 size-4 shrink-0 rtl:rotate-180" aria-hidden />{feedback.nextAction}</p>
                <button onClick={() => { resetAttempt(); startRecording(); }} className={`${btn} w-full bg-ink text-sun hover:bg-[#2a2a2a]`}>
                  <RotateCcw className="size-4" aria-hidden />{labels.retry}
                </button>
              </div>
            )}
            {stage !== "feedback" && (
              <p className="mt-3 text-[13px] leading-relaxed text-muted">{labels.coachIdle}</p>
            )}

            {/* Session coach — AI reviews the whole run of attempts */}
            {sessionTries.length >= 2 && (
              <div className="mt-5 rounded-xl border border-link/25 bg-link/5 p-4">
                {summary ? (
                  <div className="space-y-3 text-[13px]">
                    <p className="font-semibold text-ink">{summary.summary}</p>
                    {summary.focus.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {summary.focus.map((f) => (
                          <span key={f} className="rounded-full bg-link/15 px-2.5 py-0.5 text-[11px] font-bold text-link">{f}</span>
                        ))}
                      </div>
                    )}
                    <ul className="space-y-1.5">
                      {summary.nextSteps.map((s, i) => (
                        <li key={i} className="flex items-start gap-2 text-muted"><ChevronRight className="mt-0.5 size-3.5 shrink-0 rtl:rotate-180" aria-hidden />{s}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <button
                    onClick={async () => {
                      setSummarizing(true);
                      setSummary(await simmuSessionSummary({ attempts: sessionTries, level, locale }));
                      setSummarizing(false);
                    }}
                    disabled={summarizing}
                    className={`${btn} w-full border border-link/30 bg-white text-link hover:border-link`}
                  >
                    {summarizing ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
                    {labels.sessionCoach}
                  </button>
                )}
              </div>
            )}

            {/* Progress snapshot */}
            <div className="mt-6 border-t border-rule pt-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-muted">{labels.snapshot}</p>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                {[
                  { k: labels.stMinutes, v: String(progress.minutes) },
                  { k: labels.stAttempts, v: String(progress.attempts) },
                  { k: labels.stBest, v: progress.best ? `${progress.best}%` : "—" },
                  { k: labels.stDone, v: String(progress.done.length) },
                ].map((s) => (
                  <div key={s.k} className="rounded-xl bg-white p-3 ring-1 ring-rule">
                    <dd className="text-[20px] font-black text-ink">{s.v}</dd>
                    <dt className="mt-0.5 text-[11px] font-semibold text-muted">{s.k}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
