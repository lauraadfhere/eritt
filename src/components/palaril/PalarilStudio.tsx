"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Eraser, Keyboard,
  Loader2, PenLine, RotateCcw, ScanText, Sparkles, SpellCheck, Undo2,
} from "lucide-react";
import { palarilCheck, palarilRead, palarilRewrite } from "@/lib/actions/palaril";
import type { WritingCheck, HandwritingRead, RewriteResult } from "@/lib/ai/nvidia";

export type Prompt = { id: string; text: string; level: string };
export type WriteSet = { id: string; title: string; words: string[] };
type Progress = { bestWpm: number; bestAcc: number; checks: number };

const LS_KEY = "palaril-progress";
const load = (): Progress => {
  try { return { bestWpm: 0, bestAcc: 0, checks: 0, ...(JSON.parse(localStorage.getItem(LS_KEY) ?? "{}") as Partial<Progress>) }; } catch { return { bestWpm: 0, bestAcc: 0, checks: 0 }; }
};

export function PalarilStudio({
  prompts, sets, level, locale, labels,
}: {
  prompts: Prompt[];
  sets: WriteSet[];
  level: string;
  locale: "en" | "fr" | "ar";
  labels: Record<string, string>;
}) {
  const [mode, setMode] = useState<"keyboard" | "hand">("keyboard");
  const [drill, setDrill] = useState<"copy" | "free">("copy");
  const [promptIdx, setPromptIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [check, setCheck] = useState<WritingCheck | null>(null);
  const [rewriting, setRewriting] = useState(false);
  const [rewrite, setRewrite] = useState<(RewriteResult & { unavailable?: string }) | null>(null);
  const [progress, setProgress] = useState<Progress>({ bestWpm: 0, bestAcc: 0, checks: 0 });

  // Handwriting
  const [setIdx, setSetIdx] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState<(HandwritingRead & { unavailable?: string }) | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef<Point[][]>([]);
  const curStrokeRef = useRef<Point[]>([]);

  const prompt = prompts[promptIdx % prompts.length];
  const set = sets[setIdx % sets.length];
  const word = set.words[wordIdx % set.words.length];

  type Point = { x: number; y: number };

  useEffect(() => { setProgress(load()); }, []);

  const bump = (patch: Partial<Progress>) => {
    setProgress((cur) => {
      const next = { ...cur, ...patch };
      try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    });
  };

  // Live WPM + accuracy vs the target
  const elapsedMin = startedAt ? (((finishedAt ?? Date.now()) - startedAt) / 60000) : 0;
  const wpm = elapsedMin > 0 ? Math.round(typed.trim().split(/\s+/).filter(Boolean).length / elapsedMin) : 0;
  const accuracy = (() => {
    if (!typed.length || drill !== "copy") return null;
    const n = Math.min(typed.length, prompt.text.length);
    let ok = 0;
    for (let i = 0; i < n; i++) if (typed[i] === prompt.text[i]) ok++;
    return Math.round((ok / Math.max(1, prompt.text.length)) * 100);
  })();

  const onType = (v: string) => {
    if (!startedAt && v.length) setStartedAt(Date.now());
    setTyped(v);
    setCheck(null);
    setRewrite(null);
    if (drill === "copy" && v.trim() === prompt.text.trim() && !finishedAt) {
      setFinishedAt(Date.now());
      const acc = accuracy ?? 100;
      bump({ bestWpm: Math.max(progress.bestWpm, wpm), bestAcc: Math.max(progress.bestAcc, acc) });
    }
  };

  const runCheck = async () => {
    setChecking(true);
    const res = await palarilCheck({ text: typed, level, locale });
    setCheck(res);
    setChecking(false);
    bump({ checks: progress.checks + 1 });
  };

  const nextPrompt = (dir: 1 | -1) => {
    setPromptIdx((i) => (i + dir + prompts.length) % prompts.length);
    setTyped(""); setStartedAt(null); setFinishedAt(null); setCheck(null);
  };

  /* ---------- handwriting canvas ---------- */
  const ctx2d = () => canvasRef.current?.getContext("2d") ?? null;
  const pos = (e: React.PointerEvent): Point => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvasRef.current!.width, y: ((e.clientY - r.top) / r.height) * canvasRef.current!.height };
  };
  const redraw = () => {
    const c = ctx2d(); if (!c || !canvasRef.current) return;
    c.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    c.strokeStyle = "#1a1a1a"; c.lineWidth = 5; c.lineCap = "round"; c.lineJoin = "round";
    for (const stroke of strokesRef.current) {
      if (stroke.length < 2) continue;
      c.beginPath(); c.moveTo(stroke[0].x, stroke[0].y);
      for (const p of stroke.slice(1)) c.lineTo(p.x, p.y);
      c.stroke();
    }
  };
  const down = (e: React.PointerEvent) => {
    drawingRef.current = true;
    curStrokeRef.current = [pos(e)];
    canvasRef.current?.setPointerCapture(e.pointerId);
    setRead(null);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawingRef.current) return;
    curStrokeRef.current.push(pos(e));
    const c = ctx2d(); if (!c) return;
    const s = curStrokeRef.current;
    c.strokeStyle = "#1a1a1a"; c.lineWidth = 5; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(s[s.length - 2].x, s[s.length - 2].y); c.lineTo(s[s.length - 1].x, s[s.length - 1].y); c.stroke();
  };
  const up = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (curStrokeRef.current.length) strokesRef.current.push(curStrokeRef.current);
    curStrokeRef.current = [];
  };
  const clearCanvas = () => { strokesRef.current = []; curStrokeRef.current = []; redraw(); setRead(null); };
  const undo = () => { strokesRef.current.pop(); redraw(); };

  const readInk = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !strokesRef.current.length) return;
    setReading(true);
    const res = await palarilRead({ imageDataUrl: canvas.toDataURL("image/png"), target: word, locale });
    setRead(res);
    setReading(false);
    bump({ checks: progress.checks + 1 });
  };

  useEffect(() => { redraw(); }, [setIdx, wordIdx]);

  const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-[12px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="overflow-hidden rounded-2xl border border-rule bg-white shadow-sm">
      {/* Mode tabs */}
      <div className="flex gap-1.5 border-b border-rule bg-panel/50 p-3">
        <button onClick={() => setMode("keyboard")} className={`h-9 rounded-full px-4 text-[12px] font-bold transition ${mode === "keyboard" ? "bg-ink text-sun shadow-sm" : "bg-white text-ink/60 ring-1 ring-rule hover:text-ink"}`}>
          <span className="inline-flex items-center gap-1.5"><Keyboard className="size-4" aria-hidden />{labels.pcTab}</span>
        </button>
        <button onClick={() => setMode("hand")} className={`h-9 rounded-full px-4 text-[12px] font-bold transition ${mode === "hand" ? "bg-ink text-sun shadow-sm" : "bg-white text-ink/60 ring-1 ring-rule hover:text-ink"}`}>
          <span className="inline-flex items-center gap-1.5"><PenLine className="size-4" aria-hidden />{labels.handTab}</span>
        </button>
        <div className="ms-auto hidden items-center gap-3 text-[12px] font-bold text-muted sm:flex">
          <span>{labels.bestWpm}: <span className="text-ink">{progress.bestWpm}</span></span>
          <span>{labels.bestAcc}: <span className="text-ink">{progress.bestAcc ? `${progress.bestAcc}%` : "—"}</span></span>
          <span>{labels.checks}: <span className="text-ink">{progress.checks}</span></span>
        </div>
      </div>

      {mode === "keyboard" ? (
        <div className="p-6">
          {/* drill switch + prompt nav */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button onClick={() => { setDrill("copy"); setTyped(""); setCheck(null); }} className={`h-8 rounded-full px-3.5 text-[12px] font-bold ${drill === "copy" ? "bg-sun text-ink" : "text-ink/60 ring-1 ring-rule hover:text-ink"}`}>{labels.copyDrill}</button>
            <button onClick={() => { setDrill("free"); setTyped(""); setCheck(null); }} className={`h-8 rounded-full px-3.5 text-[12px] font-bold ${drill === "free" ? "bg-sun text-ink" : "text-ink/60 ring-1 ring-rule hover:text-ink"}`}>{labels.freeDrill}</button>
            {drill === "copy" && (
              <span className="ms-auto flex items-center gap-1.5">
                <button onClick={() => nextPrompt(-1)} className="grid size-8 place-items-center rounded-full border border-rule text-ink/60 hover:border-ink/40" aria-label={labels.prev}><ArrowLeft className="size-3.5 rtl:rotate-180" /></button>
                <Badge>{prompt.level}</Badge>
                <button onClick={() => nextPrompt(1)} className="grid size-8 place-items-center rounded-full border border-rule text-ink/60 hover:border-ink/40" aria-label={labels.next}><ArrowRight className="size-3.5 rtl:rotate-180" /></button>
              </span>
            )}
          </div>

          {drill === "copy" ? (
            <div className="rounded-xl border-2 border-sun bg-sun-soft p-5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">{labels.targetSentence}</p>
              <p className="mt-2 text-[clamp(1.05rem,2.6vw,1.35rem)] font-black leading-snug" dir="ltr" lang="en">
                {prompt.text.split("").map((ch, i) => {
                  const mine = typed[i];
                  const cls = mine === undefined ? "text-ink/40" : mine === ch ? "text-link" : "rounded bg-red-100 text-red-600";
                  return <span key={i} className={cls}>{ch === " " ? "\u00A0" : ch}</span>;
                })}
              </p>
              {typed.length > 0 && (
                <p className="mt-2 text-[11px] font-semibold text-ink/50">
                  {labels.typed} <span className="font-black text-ink">{typed.length}/{prompt.text.length}</span>
                </p>
              )}
            </div>
          ) : (
            <p className="rounded-xl border border-rule bg-panel/60 p-4 text-[13px] text-muted">{labels.freeHint}</p>
          )}

          <textarea
            value={typed}
            onChange={(e) => onType(e.target.value)}
            rows={drill === "copy" ? 3 : 5}
            dir="ltr" lang="en"
            placeholder={drill === "copy" ? labels.copyPlaceholder : labels.freePlaceholder}
            className="mt-4 w-full rounded-xl border-2 border-rule bg-white p-4 font-mono text-[15px] leading-relaxed text-ink outline-none transition focus:border-ink"
          />

          {/* live stats */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[13px] font-bold">
            <span className="text-muted">{labels.wpm}: <span className="text-[18px] font-black text-ink">{wpm}</span></span>
            {accuracy !== null && (
              <span className="text-muted">{labels.accuracy}: <span className={`text-[18px] font-black ${accuracy >= 95 ? "text-link" : accuracy >= 80 ? "text-ink" : "text-warn"}`}>{accuracy}%</span></span>
            )}
            {finishedAt && <span className="inline-flex items-center gap-1 rounded-full bg-link/10 px-3 py-1 text-[12px] font-bold text-link"><CheckCircle2 className="size-3.5" />{labels.done}</span>}
            <span className="ms-auto flex items-center gap-2">
              <button
                onClick={async () => {
                  setRewriting(true);
                  setRewrite(await palarilRewrite({ text: typed, level, locale }));
                  setRewriting(false);
                }}
                disabled={rewriting || !typed.trim()}
                className={`${btn} border border-link/40 bg-white text-link hover:border-link`}
              >
                {rewriting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
                {labels.improve}
              </button>
              <button onClick={runCheck} disabled={checking || !typed.trim()} className={`${btn} bg-ink text-sun hover:bg-[#2a2a2a]`}>
              {checking ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <SpellCheck className="size-4" aria-hidden />}
              {labels.smartCheck}
              </button>
            </span>
          </div>

          {/* AI rewrite — your text at two levels */}
          {rewrite && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {rewrite.unavailable ? (
                <p className="col-span-2 flex items-center gap-2 rounded-xl border border-warn/40 bg-warn/10 p-4 text-[13px] font-semibold text-ink"><CircleAlert className="size-4 shrink-0 text-warn" />{rewrite.unavailable}</p>
              ) : (
                <>
                  <div className="rounded-xl border border-rule bg-panel/50 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{labels.simpler}</p>
                    <p className="mt-1.5 text-[14px] font-medium leading-relaxed text-ink" dir="ltr">{rewrite.simpler}</p>
                  </div>
                  <div className="rounded-xl border border-link/30 bg-link/5 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-link">{labels.richer}</p>
                    <p className="mt-1.5 text-[14px] font-medium leading-relaxed text-ink" dir="ltr">{rewrite.richer}</p>
                  </div>
                  {rewrite.notes.length > 0 && (
                    <ul className="col-span-2 space-y-1.5">
                      {rewrite.notes.map((n, i) => (
                        <li key={i} className="flex items-start gap-2 text-[13px] text-muted"><Sparkles className="mt-0.5 size-3.5 shrink-0 text-link" aria-hidden />{n}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}

          {/* grammar feedback */}
          {check && (
            <div className="mt-5 space-y-3 rounded-xl border border-rule bg-panel/50 p-5">
              <div className="flex items-center gap-3">
                <span className={`grid size-13 h-13 w-13 place-items-center rounded-2xl text-[18px] font-black ${check.score >= 90 ? "bg-ink text-sun" : check.score >= 70 ? "bg-sun text-ink" : "bg-white text-warn ring-2 ring-warn"}`}>{check.score}</span>
                <p className="text-[14px] font-semibold text-ink">{check.comment}</p>
              </div>
              {check.corrected && check.corrected !== typed.trim() && (
                <div className="rounded-xl border border-link/25 bg-link/5 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-link">{labels.corrected}</p>
                  <p className="mt-1 text-[14px] font-semibold text-ink" dir="ltr">{check.corrected}</p>
                </div>
              )}
              {check.issues.length > 0 && (
                <ul className="space-y-2">
                  {check.issues.map((iss, i) => (
                    <li key={i} className="flex items-start gap-2.5 rounded-xl bg-white p-3.5 ring-1 ring-rule text-[13px]">
                      <CircleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                      <span>
                        <span dir="ltr" className="font-bold text-red-600 line-through">{iss.wrong}</span>
                        <span className="mx-1.5 text-muted">→</span>
                        <span dir="ltr" className="font-bold text-link">{iss.fix}</span>
                        <span className="mt-0.5 block text-muted">{iss.rule}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="p-6">
          {/* set + word nav */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {sets.map((s, i) => (
              <button key={s.id} onClick={() => { setSetIdx(i); setWordIdx(0); clearCanvas(); }} className={`h-8 rounded-full px-3.5 text-[12px] font-bold ${i === setIdx ? "bg-sun text-ink" : "text-ink/60 ring-1 ring-rule hover:text-ink"}`}>{s.title}</button>
            ))}
            <span className="ms-auto flex items-center gap-1.5">
              <button onClick={() => { setWordIdx((i) => Math.max(0, i - 1)); clearCanvas(); }} disabled={wordIdx === 0} className="grid size-8 place-items-center rounded-full border border-rule text-ink/60 hover:border-ink/40 disabled:opacity-30" aria-label={labels.prev}><ArrowLeft className="size-3.5 rtl:rotate-180" /></button>
              <span className="text-[12px] font-bold text-muted">{wordIdx + 1}/{set.words.length}</span>
              <button onClick={() => { setWordIdx((i) => Math.min(set.words.length - 1, i + 1)); clearCanvas(); }} disabled={wordIdx >= set.words.length - 1} className="grid size-8 place-items-center rounded-full border border-rule text-ink/60 hover:border-ink/40 disabled:opacity-30" aria-label={labels.next}><ArrowRight className="size-3.5 rtl:rotate-180" /></button>
            </span>
          </div>

          <div className="rounded-xl border-2 border-dashed border-ink/25 bg-sun-soft p-4 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">{labels.copyThis}</p>
            <p className="mt-1 text-[clamp(1.4rem,4vw,2rem)] font-black text-ink" dir="ltr" lang="en">{word}</p>
          </div>

          {/* canvas */}
          <div className="relative mt-4 overflow-hidden rounded-xl border-2 border-rule bg-white">
            <div className="pointer-events-none absolute inset-x-4 top-1/2 border-t border-dashed border-rule" aria-hidden />
            <canvas
              ref={canvasRef}
              width={880} height={280}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}
              className="h-[200px] w-full touch-none cursor-crosshair sm:h-[240px]"
              aria-label={labels.canvasLabel}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button onClick={readInk} disabled={reading || !strokesRef.current.length} className={`${btn} bg-ink text-sun hover:bg-[#2a2a2a]`}>
              {reading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ScanText className="size-4" aria-hidden />}
              {labels.detect}
            </button>
            <button onClick={undo} className={`${btn} border border-rule bg-white text-ink hover:border-ink/40`}><Undo2 className="size-4" aria-hidden />{labels.undo}</button>
            <button onClick={clearCanvas} className={`${btn} border border-rule bg-white text-ink hover:border-ink/40`}><Eraser className="size-4" aria-hidden />{labels.clear}</button>
            <span className="ms-auto text-[12px] font-semibold text-muted">{labels.inkHint}</span>
          </div>

          {/* detection result */}
          {read && (
            <div className={`mt-4 flex items-start gap-3 rounded-xl border p-4 ${read.unavailable ? "border-warn/40 bg-warn/10" : read.matchesTarget ? "border-link/40 bg-link/5" : "border-rule bg-panel/60"}`}>
              {read.unavailable ? <CircleAlert className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden /> : <ScanText className="mt-0.5 size-5 shrink-0 text-link" aria-hidden />}
              <div className="text-[13px]">
                {read.unavailable ? <p className="font-semibold text-ink">{read.unavailable}</p> : (
                  <>
                    <p className="font-semibold text-ink">
                      {labels.aiRead}: <span dir="ltr" className="text-link">{read.recognized || "—"}</span>
                      {read.matchesTarget
                        ? <span className="ms-2 inline-flex items-center gap-1 rounded-full bg-link/15 px-2.5 py-0.5 text-[11px] font-bold text-link"><CheckCircle2 className="size-3" />{labels.match}</span>
                        : <span className="ms-2 rounded-full bg-warn/15 px-2.5 py-0.5 text-[11px] font-bold text-warn">{labels.noMatch}</span>}
                    </p>
                    {read.comment && <p className="mt-1 text-muted">{read.comment}</p>}
                    {!read.matchesTarget && <p className="mt-1.5 text-muted">{labels.target}: <span dir="ltr" className="font-bold text-ink">{word}</span></p>}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center rounded-full bg-sun px-2.5 py-0.5 text-[11px] font-black text-ink">{children}</span>
);
