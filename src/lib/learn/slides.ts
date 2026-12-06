import type { Lesson } from "@/lib/library";

export type Slide =
  | { kind: "title"; title: string; subtitle: string; meta: string[]; notes: string }
  | { kind: "bullets"; title: string; bullets: string[]; notes: string }
  | { kind: "vocab"; title: string; rows: { en: string; support: string }[]; notes: string }
  | { kind: "dialogue"; title: string; lines: { speaker: string; line: string }[]; notes: string }
  | { kind: "step"; title: string; badge: string; body: string; notes: string }
  | { kind: "quiz"; title: string; items: { q: string; a: string }[]; notes: string }
  | { kind: "end"; title: string; bullets: string[]; notes: string };

const chunk = <T,>(arr: T[], n: number) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

// Turns a catalogue lesson into a presentation deck: title, objectives,
// vocabulary, dialogue, one slide per step, practice and a summary.
export function buildSlides(lesson: Lesson, support: "ar" | "fr"): Slide[] {
  const slides: Slide[] = [
    {
      kind: "title",
      title: lesson.title,
      subtitle: lesson.localContext,
      meta: [lesson.id, lesson.cefr, lesson.duration, lesson.track].filter(Boolean),
      notes: `Welcome. Today: ${lesson.title}. Context: ${lesson.localContext}.`,
    },
    { kind: "bullets", title: "By the end of this lesson you can…", bullets: lesson.objectives, notes: "Read each objective aloud. These are the 'I can' goals for the exit check." },
  ];
  chunk(lesson.vocabulary, 8).forEach((rows, i, all) =>
    slides.push({
      kind: "vocab",
      title: all.length > 1 ? `Key words (${i + 1}/${all.length})` : "Key words",
      rows: rows.map((v) => ({ en: v.en, support: support === "fr" ? v.fr : v.ar })),
      notes: "Say each word, then repeat it twice. Cover the translation and test yourself.",
    }),
  );
  chunk(lesson.dialogue, 8).forEach((lines, i, all) =>
    slides.push({ kind: "dialogue", title: all.length > 1 ? `Dialogue (${i + 1}/${all.length})` : "Dialogue", lines, notes: "Read the dialogue in pairs, then swap roles." }),
  );
  for (const s of lesson.steps) {
    slides.push({ kind: "step", title: s.name, badge: `Step ${s.n} · ${s.duration}`, body: s.body, notes: s.note || `Step ${s.n}: ${s.name}.` });
  }
  chunk(lesson.practice, 4).forEach((items, i, all) =>
    slides.push({
      kind: "quiz",
      title: all.length > 1 ? `Practice (${i + 1}/${all.length})` : "Practice",
      items: items.map((p) => ({ q: p.prompt, a: p.answer })),
      notes: "Try each question first, then click to reveal the answer.",
    }),
  );
  slides.push({
    kind: "end",
    title: "Summary",
    bullets: [...lesson.objectives.slice(0, 3), "Review the new words tomorrow", "Take the exit check to complete the lesson"],
    notes: "Well done. Finish with the exit check on the lesson page.",
  });
  return slides;
}
