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

export function speechRecognitionSupported() {
  return typeof window !== "undefined" && createRecognizer() !== null;
}

export type MicDevice = { deviceId: string; label: string };

// Enumerate audio inputs. Labels are only exposed after a mic permission grant,
// so callers should ensureMic() first if they want real names.
export async function listMics(): Promise<MicDevice[]> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) return [];
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((d) => d.kind === "audioinput")
    .map((d, i) => ({ deviceId: d.deviceId, label: d.label || `Microphone ${i + 1}` }));
}

// Ask for mic access once (permission prompt). The stream is stopped right away —
// the recognizer opens its own channel afterwards.
export async function ensureMic(deviceId?: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return false;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: deviceId ? { deviceId: { exact: deviceId } } : true,
    });
    stream.getTracks().forEach((tr) => tr.stop());
    return true;
  } catch {
    return false;
  }
}

const normWord = (s: string) => s.toLowerCase().replace(/[^a-z0-9'’\s]/g, " ").replace(/\s+/g, " ").trim();

// Pronunciation score: share of target words the recognizer heard (0–100).
export function scorePronunciation(target: string, heard: string): number {
  const want = normWord(target).split(" ").filter(Boolean);
  const got = new Set(normWord(heard).split(" ").filter(Boolean));
  if (!want.length || !got.size) return 0;
  const hit = want.filter((w) => got.has(w)).length;
  return Math.round((hit / want.length) * 100);
}
