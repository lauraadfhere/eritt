"use client";

// Browser text-to-speech (en-GB) and speech-to-text. Nothing leaves the device
// except what the browser engine itself uses; we never upload audio.

export function speak(text: string, slow = false) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const clean = text.replace(/\*+/g, "").replace(/\s+/g, " ").trim();
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = "en-GB";
  u.rate = slow ? 0.75 : 0.95;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("en-GB")) ?? window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("en"));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
  return true;
}

export function speakSequence(lines: string[], slow = false) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  for (const line of lines) {
    const u = new SpeechSynthesisUtterance(line.replace(/\*+/g, ""));
    u.lang = "en-GB";
    u.rate = slow ? 0.75 : 0.95;
    window.speechSynthesis.speak(u);
  }
}

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

export function createRecognizer(): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const r = new Ctor();
  r.lang = "en-GB";
  r.interimResults = true;
  r.continuous = true;
  return r;
}
