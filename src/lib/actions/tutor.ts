"use server";

import { getSession, isChildProfile } from "@/lib/session";
import { getLesson, type Lesson } from "@/lib/library";
import { create, safe } from "@/lib/db";

export type Turn = { role: "partner" | "learner"; text: string };
export type TutorReply = { text: string; correction?: string; done: boolean; mode: "ai" | "scripted" };

const MAX_TURNS = 8;

// One correction at the end, in the support language (ls_p1 §1.4).
function correctionFor(history: Turn[], support: "ar" | "fr") {
  const said = history.filter((h) => h.role === "learner").map((h) => h.text).join(" ");
  const rules: [RegExp, { ar: string; fr: string }][] = [
    [/\bi (from|student|teacher|a |an |happy|ok)\b/i, { ar: "تذكّر الفعل am: قل I'm from… أو I'm a student.", fr: "N'oubliez pas am : dites I'm from… ou I'm a student." }],
    [/\b(he|she|it) (go|work|like|want|live|have)\b/i, { ar: "مع he/she/it نضيف s: she works, he lives.", fr: "Avec he/she/it, ajoutez -s : she works." }],
    [/(^|[.!?]\s+)i\b/, { ar: "الضمير I يُكتب دائماً بحرف كبير.", fr: "Le pronom I s'écrit toujours en majuscule." }],
    [/\bi am agree\b/i, { ar: "قل I agree وليس I am agree.", fr: "Dites I agree, pas I am agree." }],
    [/\bhow much (it|this) cost\b/i, { ar: "قل How much does it cost?", fr: "Dites How much does it cost?" }],
  ];
  const hit = rules.find(([re]) => re.test(said));
  if (hit) return hit[1][support];
  return support === "fr" ? "Très bien ! Essayez d'ajouter please pour être plus poli." : "أحسنت! جرّب إضافة please لتكون أكثر لباقة.";
}

function scripted(lesson: Lesson, history: Turn[], support: "ar" | "fr"): TutorReply {
  const speakers = [...new Set(lesson.dialogue.map((d) => d.speaker))];
  const partner = speakers[0];
  const lines = lesson.dialogue.filter((d) => d.speaker === partner).map((d) => d.line.replace(/\*/g, ""));
  const learnerTurns = history.filter((h) => h.role === "learner").length;
  if (!lines.length) {
    const prompts = lesson.objectives.map((o) => o.replace(/^I can /i, "Can you ").replace(/\.$/, "?"));
    const next = prompts[learnerTurns - 1];
    return next && learnerTurns < MAX_TURNS / 2
      ? { text: next, done: false, mode: "scripted" }
      : { text: "Thank you, that was good practice!", correction: correctionFor(history, support), done: true, mode: "scripted" };
  }
  const next = lines[learnerTurns];
  if (!next || learnerTurns >= MAX_TURNS) {
    return { text: "Thank you! That was a great conversation.", correction: correctionFor(history, support), done: true, mode: "scripted" };
  }
  return { text: next, done: false, mode: "scripted" };
}

export async function tutorOpening(lessonId: string): Promise<TutorReply> {
  const lesson = getLesson(lessonId);
  if (!lesson) return { text: "Hello! Shall we practise?", done: false, mode: "scripted" };
  const first = lesson.dialogue[0]?.line.replace(/\*/g, "");
  return { text: first ?? `Hello! Let's practise: ${lesson.title}.`, done: false, mode: "scripted" };
}

export async function tutorReply(lessonId: string, history: Turn[]): Promise<TutorReply> {
  const lesson = getLesson(lessonId);
  if (!lesson) return { text: "Sorry, I can't find this lesson.", done: true, mode: "scripted" };
  const clean = history.slice(-2 * MAX_TURNS).map((h) => ({ role: h.role, text: String(h.text).slice(0, 400) }));
  const session = await getSession();
  const profile = session?.active;
  const support = profile?.supportLanguage === "fr" ? "fr" : "ar";
  // Children get scripted content only; guardians can also switch AI off (§6.1, §9.6).
  const allowAi = Boolean(process.env.OPENAI_API_KEY) && profile && !isChildProfile(profile) && profile.aiEnabled;

  let reply: TutorReply = scripted(lesson, clean, support);
  if (allowAi && !reply.done) {
    const roleplay = lesson.steps.find((s) => s.n === 7)?.body ?? "";
    const system = [
      `You are a friendly English conversation partner for an Algerian learner at CEFR ${lesson.cefr}.`,
      `Lesson: ${lesson.title}. Setting: ${lesson.localContext}.`,
      `Roleplay brief: ${roleplay.replace(/\*/g, "")}`,
      `Useful words: ${lesson.vocabulary.map((v) => v.en).join(", ")}.`,
      "Rules: stay in character; reply in English only; at most 2 short sentences at the learner's level; never discuss politics, religion, dating, or personal data; do not ask for contact details; if the learner is off-topic, steer back to the lesson situation.",
      profile?.ageStage === "teen" ? "The learner is a teenager: keep everything school-safe." : "",
    ].join("\n");
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          max_tokens: 120,
          temperature: 0.6,
          messages: [{ role: "system", content: system }, ...clean.map((h) => ({ role: h.role === "partner" ? "assistant" : "user", content: h.text }))],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        const text = data.choices?.[0]?.message?.content?.trim();
        const learnerTurns = clean.filter((h) => h.role === "learner").length;
        if (text) reply = learnerTurns >= MAX_TURNS ? { text, correction: correctionFor(clean, support), done: true, mode: "ai" } : { text, done: false, mode: "ai" };
      }
    } catch {
      // Fall back to the scripted partner.
    }
  }

  if (profile) {
    const last = clean.filter((h) => h.role === "learner").pop()?.text ?? "";
    await safe(() => create("ai_logs", { profileId: profile.$id, lessonId: lesson.id, prompt: last, reply: reply.text.slice(0, 2000), flagged: false, rating: null }), null);
  }
  return reply;
}
