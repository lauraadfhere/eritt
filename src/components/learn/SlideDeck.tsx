"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, Maximize, Minimize, NotebookPen, Pause, Play, StickyNote, Volume2 } from "lucide-react";
import { InlineMd, stripMd } from "./InlineMd";
import { quickNote } from "@/lib/actions/workspace";
import type { Slide } from "@/lib/learn/slides";

type Labels = { prev: string; next: string; notes: string; thumbs: string; fullscreen: string; play: string; pause: string; myNote: string; save: string; saved: string; signIn: string; reveal: string };

function slideText(s: Slide): string {
  switch (s.kind) {
    case "title": return `${s.title}. ${s.subtitle}`;
    case "bullets": case "end": return `${s.title}. ${s.bullets.join(". ")}`;
    case "vocab": return `${s.title}. ${s.rows.map((r) => r.en).join(". ")}`;
    case "dialogue": return s.lines.map((l) => l.line).join(" ");
    case "step": return `${s.title}. ${s.body}`;
    case "quiz": return `${s.title}. ${s.items.map((i) => i.q).join(". ")}`;
  }
}

// Sizes use container-query units (cqw) so every slide scales like a real
// 16:9 presentation at any width, including fullscreen.
function SlideView({ slide, revealed, onReveal, revealLabel }: { slide: Slide; revealed: Set<number>; onReveal: (i: number) => void; revealLabel: string }) {
  if (slide.kind === "title")
    return (
      <div className="flex h-full flex-col justify-center bg-sun p-[6cqw] text-ink">
        <div className="flex flex-wrap gap-[1cqw]">
          {slide.meta.map((m) => (
            <span key={m} className="bg-ink px-[1.2cqw] py-[0.4cqw] text-[1.6cqw] font-bold text-sun">{m}</span>
          ))}
        </div>
        <h2 className="mt-[2.5cqw] font-display text-[5.4cqw] font-bold leading-[1.05]">{slide.title}</h2>
        <p className="mt-[2cqw] max-w-[80%] text-[2.2cqw] leading-snug text-ink/75">{slide.subtitle}</p>
        <span className="mt-auto font-hand text-[3cqw]">I love English</span>
      </div>
    );
  const frame = (children: React.ReactNode, badge?: string) => (
    <div className="flex h-full flex-col bg-white p-[4.5cqw] text-ink">
      <div className="flex items-start justify-between gap-[2cqw] border-b-[0.4cqw] border-sun pb-[1.5cqw]">
        <h2 className="font-display text-[3.6cqw] font-bold leading-tight">{slide.title}</h2>
        {badge && <span className="shrink-0 bg-ink px-[1.2cqw] py-[0.4cqw] text-[1.5cqw] font-bold text-sun">{badge}</span>}
      </div>
      <div className="mt-[2.5cqw] min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
  switch (slide.kind) {
    case "bullets":
    case "end":
      return frame(
        <ul className="space-y-[1.6cqw]">
          {slide.bullets.map((b) => (
            <li key={b} className="flex gap-[1.5cqw] text-[2.4cqw] leading-snug">
              <span className="mt-[0.9cqw] size-[1.2cqw] shrink-0 bg-sun" aria-hidden />
              <span><InlineMd text={b} /></span>
            </li>
          ))}
        </ul>,
      );
    case "vocab":
      return frame(
        <div className="grid grid-cols-2 gap-x-[3cqw] gap-y-[1.3cqw]">
          {slide.rows.map((r) => (
            <div key={r.en} className="flex items-baseline justify-between gap-[1.5cqw] border-b border-ink/10 pb-[0.8cqw]">
              <span className="text-[2.3cqw] font-bold" lang="en">{r.en}</span>
              <span className="text-[2cqw] text-ink/60" dir="auto">{r.support}</span>
            </div>
          ))}
        </div>,
      );
    case "dialogue":
      return frame(
        <ul className="space-y-[1.1cqw]">
          {slide.lines.map((l, i) => (
            <li key={i} className={`flex gap-[1.5cqw] text-[2.1cqw] leading-snug ${i % 2 ? "ps-[6cqw]" : ""}`}>
              <span className={`shrink-0 px-[1cqw] font-bold ${i % 2 ? "bg-ink text-sun" : "bg-sun text-ink"}`}>{l.speaker}</span>
              <span><InlineMd text={l.line} /></span>
            </li>
          ))}
        </ul>,
      );
    case "step":
      return frame(<p className="text-[2.5cqw] leading-relaxed"><InlineMd text={slide.body} /></p>, slide.badge);
    case "quiz":
      return frame(
        <ol className="space-y-[1.8cqw]">
          {slide.items.map((it, i) => (
            <li key={i} className="text-[2.2cqw] leading-snug">
              <span className="font-bold">{i + 1}. </span>
              <InlineMd text={it.q} />
              <div className="mt-[0.6cqw]">
                {revealed.has(i) ? (
                  <span className="bg-sun-soft px-[1cqw] font-semibold"><InlineMd text={it.a} /></span>
                ) : (
                  <button type="button" onClick={() => onReveal(i)} className="border border-ink/30 px-[1cqw] text-[1.6cqw] font-bold hover:border-ink">
                    {revealLabel}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>,
      );
  }
}

export function SlideDeck({ slides, lessonId, signedIn, labels }: { slides: Slide[]; lessonId: string; signedIn: boolean; labels: Labels }) {
  const storeKey = `ile_slide_${lessonId}`;
  const [idx, setIdx] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const [thumbs, setThumbs] = useState(true);
  const [full, setFull] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const last = slides.length - 1;

  const go = useCallback((n: number) => {
    setIdx(Math.max(0, Math.min(last, n)));
    setRevealed(new Set());
  }, [last]);

  // Resume where the learner left off.
  useEffect(() => {
    const saved = Number(localStorage.getItem(storeKey));
    if (!(saved > 0 && saved <= last)) return;
    const id = requestAnimationFrame(() => setIdx(saved));
    return () => cancelAnimationFrame(id);
  }, [storeKey, last]);
  useEffect(() => localStorage.setItem(storeKey, String(idx)), [storeKey, idx]);

  const toggleFull = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await stage.current?.requestFullscreen();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("textarea, input")) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(idx + 1); }
      else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(idx - 1); }
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(last);
      else if (e.key === "f") void toggleFull();
      else if (e.key === "n") setNotesOpen((v) => !v);
      else if (e.key === "t") setThumbs((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  // Read-aloud presentation mode: narrate the slide, then auto-advance.
  useEffect(() => {
    if (!playing || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(stripMd(slideText(slides[idx])));
    u.lang = "en-GB";
    u.rate = 0.95;
    let timer: number | undefined;
    u.onend = () => {
      if (idx >= last) setPlaying(false);
      else timer = window.setTimeout(() => go(idx + 1), 900);
    };
    synth.speak(u);
    return () => {
      window.clearTimeout(timer);
      synth.cancel();
    };
  }, [playing, idx, slides, last, go]);

  const saveNote = async () => {
    if (!note.trim()) return;
    const res = await quickNote(lessonId, `[Slide ${idx + 1}: ${slides[idx].title}]\n${note}`);
    if (res.ok) {
      setNote("");
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    }
  };

  const slide = slides[idx];
  const btn = "grid size-10 place-items-center border border-white/20 text-white transition hover:border-sun hover:text-sun disabled:opacity-30";

  return (
    <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)]" dir="ltr">
      {thumbs && (
        <ol className="hidden max-h-[70vh] w-44 space-y-2 overflow-y-auto pe-1 lg:block" aria-label={labels.thumbs}>
          {slides.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === idx ? "true" : undefined}
                className={`flex w-full items-start gap-2 border-2 p-2 text-start text-[12px] font-semibold leading-snug transition ${i === idx ? "border-ink bg-sun text-ink" : "border-rule bg-white text-muted hover:border-ink/40"}`}
              >
                <span className="shrink-0 font-bold">{i + 1}</span>
                <span className="line-clamp-2">{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <div className="min-w-0 space-y-3">
        <div ref={stage} className={`flex flex-col bg-ink ${full ? "justify-center p-6" : ""}`}>
          <div className={`relative mx-auto aspect-video w-full overflow-hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] [container-type:inline-size] ${full ? "max-h-[85vh] max-w-[calc(85vh*16/9)]" : ""}`}>
            <SlideView slide={slide} revealed={revealed} onReveal={(i) => setRevealed((r) => new Set(r).add(i))} revealLabel={labels.reveal} />
            <span className="absolute bottom-[1.5cqw] end-[2cqw] text-[1.4cqw] font-bold text-ink/40">{idx + 1} / {slides.length}</span>
          </div>
          <div className="h-1 bg-white/10" aria-hidden>
            <div className="h-full bg-sun transition-all" style={{ width: `${((idx + 1) / slides.length) * 100}%` }} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <button type="button" className={btn} onClick={() => go(idx - 1)} disabled={idx === 0} aria-label={labels.prev}><ChevronLeft className="size-5" aria-hidden /></button>
              <span className="min-w-16 text-center text-[13px] font-bold text-white" aria-live="polite">{idx + 1} / {slides.length}</span>
              <button type="button" className={btn} onClick={() => go(idx + 1)} disabled={idx === last} aria-label={labels.next}><ChevronRight className="size-5" aria-hidden /></button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className={`${btn} ${playing ? "border-sun text-sun" : ""}`} onClick={() => setPlaying((p) => !p)} aria-label={playing ? labels.pause : labels.play} title={playing ? labels.pause : labels.play}>
                {playing ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
              </button>
              <button type="button" className={`${btn} max-lg:hidden ${thumbs ? "border-sun text-sun" : ""}`} onClick={() => setThumbs((v) => !v)} aria-label={labels.thumbs} title={`${labels.thumbs} (T)`}><LayoutGrid className="size-5" aria-hidden /></button>
              <button type="button" className={`${btn} ${notesOpen ? "border-sun text-sun" : ""}`} onClick={() => setNotesOpen((v) => !v)} aria-label={labels.notes} title={`${labels.notes} (N)`}><StickyNote className="size-5" aria-hidden /></button>
              <button type="button" className={btn} onClick={() => void toggleFull()} aria-label={labels.fullscreen} title={`${labels.fullscreen} (F)`}>{full ? <Minimize className="size-5" aria-hidden /> : <Maximize className="size-5" aria-hidden />}</button>
            </div>
          </div>
        </div>

        {notesOpen && (
          <div className="grid gap-4 md:grid-cols-2">
            <section className="border-s-4 border-sun bg-panel p-4">
              <h3 className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-widest text-muted"><Volume2 className="size-4" aria-hidden />{labels.notes}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-text"><InlineMd text={slide.notes} /></p>
            </section>
            <section className="border border-rule p-4">
              <h3 className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-widest text-muted"><NotebookPen className="size-4" aria-hidden />{labels.myNote}</h3>
              {signedIn ? (
                <>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} dir="auto" className="mt-2 w-full border border-rule p-2.5 text-[14px] outline-none focus:border-ink" />
                  <div className="mt-2 flex items-center gap-3">
                    <button type="button" onClick={() => void saveNote()} className="bg-ink px-4 py-2 text-[13px] font-bold text-sun hover:bg-[#2a2a2a]">{labels.save}</button>
                    {saved && <span className="text-[13px] font-semibold text-brand" role="status">{labels.saved}</span>}
                  </div>
                </>
              ) : (
                <p className="mt-2 text-[14px] text-muted">{labels.signIn}</p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
