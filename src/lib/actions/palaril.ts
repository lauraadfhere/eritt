"use server";

import { getSession } from "@/lib/session";
import { nvidiaWritingCheck, nvidiaHandwritingCheck, nvidiaRewrite, type WritingCheck, type HandwritingRead, type RewriteResult } from "@/lib/ai/nvidia";

const str = (v: unknown, max = 2000) => String(v ?? "").slice(0, max);

// Local grammar heuristics — used when NVIDIA is unreachable or the learner
// is a guest. Catches the errors an English learner actually makes.
const RULES: { match: RegExp; fix: (m: string) => string; rule: Record<"en" | "fr" | "ar", string> }[] = [
  { match: /\bi\b/g, fix: () => "I", rule: { en: "The pronoun “I” is always capitalised.", fr: "Le pronom « I » prend toujours une majuscule.", ar: "ضمير «I» يُكتب دائمًا بحرف كبير." } },
  { match: /\b(dont|doesnt|cant|wont|isnt|arent|didnt)\b/gi, fix: (m) => m.replace(/t$/i, "'t").replace(/^(dont)$/i, "don't").replace(/^(doesnt)$/i, "doesn't").replace(/^(cant)$/i, "can't").replace(/^(wont)$/i, "won't").replace(/^(isnt)$/i, "isn't").replace(/^(arent)$/i, "aren't").replace(/^(didnt)$/i, "didn't"), rule: { en: "Negative contractions need an apostrophe.", fr: "Les contractions négatives prennent une apostrophe.", ar: "الاختصارات المنفية تحتاج فاصلة عليا." } },
  { match: /\ba\s+(?=[aeiou]\w)/g, fix: () => "an ", rule: { en: "Use “an” before a vowel sound.", fr: "Utilisez « an » devant une voyelle.", ar: "استخدم «an» قبل صوت متحرك." } },
  { match: /\byour welcome\b/gi, fix: () => "you're welcome", rule: { en: "“You're welcome” = “you are welcome”.", fr: "« You're welcome » = « you are welcome ».", ar: "«You're welcome» تعني «you are welcome»." } },
  { match: /\bits a\b/gi, fix: () => "it's a", rule: { en: "“It's” = “it is”; “its” is possessive.", fr: "« It's » = « it is » ; « its » est possessif.", ar: "«It's» تعني «it is»؛ «its» للملكية." } },
];

function localCheck(text: string, locale: "en" | "fr" | "ar"): WritingCheck {
  let corrected = text.trim();
  const issues: WritingCheck["issues"] = [];
  for (const r of RULES) {
    corrected = corrected.replace(r.match, (w) => { if (issues.length < 3) issues.push({ wrong: w, fix: r.fix(w), rule: r.rule[locale] }); return r.fix(w); });
  }
  if (corrected && !/[.!?…]$/.test(corrected)) {
    corrected += ".";
    if (issues.length < 3) issues.push({ wrong: corrected.slice(-1), fix: "…", rule: { en: "End the sentence with a full stop.", fr: "Terminez la phrase par un point.", ar: "اختم الجملة بنقطة." }[locale] });
  }
  if (corrected && /^[a-z]/.test(corrected)) {
    corrected = corrected[0].toUpperCase() + corrected.slice(1);
    if (issues.length < 3) issues.push({ wrong: corrected[0].toLowerCase(), fix: corrected[0], rule: { en: "Start every sentence with a capital letter.", fr: "Commencez chaque phrase par une majuscule.", ar: "ابدأ كل جملة بحرف كبير." }[locale] });
  }
  const score = Math.max(30, 100 - issues.length * 15);
  return {
    score,
    corrected,
    issues,
    comment: issues.length === 0
      ? { en: "Clean writing — no common errors found.", fr: "Écriture propre — aucune erreur courante.", ar: "كتابة سليمة — لا أخطاء شائعة." }[locale]
      : { en: `${issues.length} point${issues.length > 1 ? "s" : ""} to fix — see below.`, fr: `${issues.length} point${issues.length > 1 ? "s" : ""} à corriger.`, ar: `${issues.length} نقطة للتصحيح — انظر أدناه.` }[locale],
  };
}

export async function palarilCheck(input: { text: string; level: string; locale: "en" | "fr" | "ar" }): Promise<WritingCheck> {
  const text = str(input.text, 2000).trim();
  const locale = input.locale === "ar" || input.locale === "fr" ? input.locale : "en";
  if (!text) return localCheck("(empty)", locale);
  const session = await getSession();
  if (session) {
    const ai = await nvidiaWritingCheck({ text, learnerLevel: str(input.level, 4) || "A1", replyLanguage: locale }).catch(() => null);
    if (ai) return ai;
  }
  return localCheck(text, locale);
}

export async function palarilRewrite(input: { text: string; level: string; locale: "en" | "fr" | "ar" }): Promise<RewriteResult & { unavailable?: string }> {
  const text = str(input.text, 2000).trim();
  const locale = input.locale === "ar" || input.locale === "fr" ? input.locale : "en";
  const session = await getSession();
  if (session && text) {
    const ai = await nvidiaRewrite({ text, learnerLevel: str(input.level, 4) || "A1", replyLanguage: locale }).catch(() => null);
    if (ai) return ai;
  }
  return {
    simpler: text,
    richer: text,
    notes: [],
    unavailable: {
      en: "The AI rewriter isn't available right now — the smart check still works.",
      fr: "Le réécrivain IA n'est pas disponible — le correcteur fonctionne toujours.",
      ar: "المحسِّن الذكي غير متاح الآن — المدقق لا يزال يعمل.",
    }[locale],
  };
}

export async function palarilRead(input: { imageDataUrl: string; target: string; locale: "en" | "fr" | "ar" }): Promise<HandwritingRead & { unavailable?: string }> {
  const locale = input.locale === "ar" || input.locale === "fr" ? input.locale : "en";
  const target = str(input.target, 120);
  const session = await getSession();
  if (session) {
    const ai = await nvidiaHandwritingCheck({ imageDataUrl: str(input.imageDataUrl, 4_000_000), target, replyLanguage: locale }).catch(() => null);
    if (ai) return ai;
  }
  return {
    recognized: "",
    matchesTarget: false,
    comment: "",
    unavailable: {
      en: "AI reading isn't available right now — compare your handwriting with the target yourself.",
      fr: "La lecture IA n'est pas disponible — comparez vous-même votre écriture à la cible.",
      ar: "القراءة بالذكاء الاصطناعي غير متاحة الآن — قارن كتابتك بالهدف بنفسك.",
    }[locale],
  };
}
