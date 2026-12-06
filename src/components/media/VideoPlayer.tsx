"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";
import type { Embed } from "@/lib/media";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

// Video reader: YouTube/Vimeo use their privacy-friendly embeds; direct
// files get custom controls — speed (great for listening practice), ±10s,
// keyboard shortcuts, fullscreen and resume-where-you-left-off.
export function VideoPlayer({ embed, title, storageKey }: { embed: Embed; title: string; storageKey: string }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const resume = Number(localStorage.getItem(storageKey));
    const onMeta = () => {
      setDuration(v.duration);
      if (resume > 5 && resume < v.duration - 5) v.currentTime = resume;
    };
    const onTime = () => {
      setTime(v.currentTime);
      if (Math.floor(v.currentTime) % 5 === 0) localStorage.setItem(storageKey, String(Math.floor(v.currentTime)));
    };
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("play", () => setPlaying(true));
    v.addEventListener("pause", () => setPlaying(false));
    return () => {
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("timeupdate", onTime);
    };
  }, [storageKey]);

  if (embed.type === "youtube" || embed.type === "vimeo") {
    return (
      <div className="aspect-video w-full overflow-hidden bg-ink">
        <iframe src={embed.src} title={title} className="size-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
      </div>
    );
  }

  const v = () => video.current!;
  const toggle = () => (v().paused ? void v().play() : v().pause());
  const seek = (d: number) => (v().currentTime = Math.max(0, Math.min(duration, v().currentTime + d)));
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => seek(-5),
      ArrowRight: () => seek(5),
      j: () => seek(-10),
      l: () => seek(10),
      m: () => { v().muted = !v().muted; setMuted(v().muted); },
      f: () => void (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen()),
    };
    if (map[e.key]) { e.preventDefault(); map[e.key](); }
  };
  const btn = "grid size-9 place-items-center text-white transition hover:text-sun";

  return (
    <div ref={box} tabIndex={0} onKeyDown={onKey} className="group relative w-full bg-ink outline-none focus-visible:ring-4 focus-visible:ring-sun" dir="ltr">
      <video ref={video} src={embed.src} className="aspect-video w-full bg-black" onClick={toggle} preload="metadata" playsInline aria-label={title} />
      {!playing && (
        <button type="button" onClick={toggle} aria-label="Play" className="absolute inset-0 m-auto grid size-20 place-items-center bg-sun text-ink shadow-xl transition hover:scale-105">
          <Play className="size-9 translate-x-0.5" fill="currentColor" aria-hidden />
        </button>
      )}
      <div className="flex items-center gap-1 px-2 py-1.5">
        <button type="button" className={btn} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}</button>
        <button type="button" className={btn} onClick={() => seek(-10)} aria-label="Back 10 seconds"><RotateCcw className="size-4" aria-hidden /></button>
        <button type="button" className={btn} onClick={() => seek(10)} aria-label="Forward 10 seconds"><RotateCw className="size-4" aria-hidden /></button>
        <span className="w-24 text-center text-[12px] font-semibold tabular-nums text-white/80">{fmt(time)} / {fmt(duration)}</span>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          onChange={(e) => (v().currentTime = Number(e.target.value))}
          aria-label="Seek"
          className="h-1 min-w-0 flex-1 cursor-pointer accent-[var(--color-sun)]"
        />
        <select
          value={speed}
          onChange={(e) => { const s = Number(e.target.value); v().playbackRate = s; setSpeed(s); }}
          aria-label="Playback speed"
          className="bg-transparent px-1 text-[12px] font-bold text-white outline-none [&>option]:text-ink"
        >
          {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
        </select>
        <button type="button" className={btn} onClick={() => { v().muted = !v().muted; setMuted(v().muted); }} aria-label={muted ? "Unmute" : "Mute"}>{muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}</button>
        <button type="button" className={btn} onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen())} aria-label="Fullscreen"><Maximize className="size-4" aria-hidden /></button>
      </div>
    </div>
  );
}
