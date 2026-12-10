"use server";

import { getSession } from "@/lib/session";
import { nvidiaCoach, nvidiaSessionSummary, type CoachFeedback, type SessionSummary } from "@/lib/ai/nvidia";

export type SimmuFeedbackInput = {
  targetText: string;
  recognizedText: string;
  matchPercent: number;
  missedWords: string[];
  level: string;
  locale: "en" | "fr" | "ar";
};

// Sound-target guidance library — authored fallbacks used when NVIDIA is
// unreachable, and grounding for the coach so it never invents instructions.
const SOUND_TIPS: Record<string, { match: RegExp; tip: Record<"en" | "fr" | "ar", string> }> = {
  th: {
    match: /^th/i,
    tip: {
      en: "Place your tongue lightly between your teeth and release air — don't replace it with /s/ or /z/.",
      fr: "Placez la langue légèrement entre les dents et soufflez — ne la remplacez pas par /s/ ou /z/.",
      ar: "ضع لسانك برفق بين أسنانك وادفع الهواء — لا تستبدله بـ /s/ أو /z/.",
    },
  },
  sh: {
    match: /^(sh|ch|ti|ci|ss)/i,
    tip: {
      en: "Round your lips slightly and push air out for the /ʃ/ sound — like asking for silence.",
      fr: "Arrondissez les lèvres et soufflez pour /ʃ/ — comme pour demander le silence.",
      ar: "قرّب شفتيك وادفع الهواء لصوت /ʃ/ — كأنك تطلب الصمت.",
    },
  },
  ing: {
    match: /ing$/i,
    tip: {
      en: "Finish with a clear /ŋ/ — let the sound ring at the back of your mouth, don't drop the final g sound.",
      fr: "Terminez par un /ŋ/ clair — laissez le son résonner au fond de la bouche.",
      ar: "اختم بصوت /ŋ/ واضح — دع الصوت يتردد في مؤخرة الفم.",
    },
  },
  v: {
    match: /^v|v/i,
    tip: {
      en: "Touch your upper teeth to your lower lip and vibrate — /v/ is voiced, /f/ is not.",
      fr: "Posez les dents du haut sur la lèvre inférieure et faites vibrer — /v/ est sonore.",
      ar: "المس شفتك السفلى بأسنانك العليا مع اهتزاز — /v/ صوت مجهور.",
    },
  },
  r: {
    match: /^r/i,
    tip: {
      en: "Curl your tongue back without touching the roof of your mouth for the English /r/.",
      fr: "Recourbez la langue sans toucher le palais pour le /r/ anglais.",
      ar: "اعقِر لسانك دون لمس سقف الفم لصوت /r/ الإنجليزية.",
    },
  },
};

const tipFor = (word: string, locale: "en" | "fr" | "ar") => {
  const t = Object.values(SOUND_TIPS).find((s) => s.match.test(word));
  return t ? t.tip[locale] : {
    en: "Say the word slowly, syllable by syllable, then speed up to a natural pace.",
    fr: "Dites le mot lentement, syllabe par syllabe, puis accélérez.",
    ar: "قل الكلمة ببطء مقطعًا مقطعًا ثم أسرع تدريجيًا.",
  }[locale];
};

const str = (v: unknown, max = 300) => String(v ?? "").slice(0, max);

export async function simmuFeedback(input: SimmuFeedbackInput): Promise<CoachFeedback> {
  const session = await getSession();
  const target = str(input.targetText, 300);
  const heard = str(input.recognizedText, 500);
  const score = Math.max(0, Math.min(100, Math.round(input.matchPercent || 0)));
  const missed = (input.missedWords ?? []).slice(0, 4).map((w) => str(w, 40));
  const level = str(input.level, 4) || "A1";
  const locale = input.locale === "ar" || input.locale === "fr" ? input.locale : "en";

  if (session) {
    const coach = await nvidiaCoach({
      targetText: target,
      recognizedText: heard,
      matchPercent: score,
      missedWords: missed,
      learnerLevel: level,
      replyLanguage: locale,
    }).catch(() => null);
    if (coach) return coach;
  }

  const L = {
    great: { en: "Excellent — that was clearly understood.", fr: "Excellent — c'était parfaitement clair.", ar: "ممتاز — كان واضحًا تمامًا." },
    good: { en: "Good attempt — mostly understandable.", fr: "Bien — presque tout était clair.", ar: "جيد — كان مفهومًا في الغالب." },
    retry: { en: "Keep going — listen to the model and try once more.", fr: "Continue — écoutez le modèle et réessayez.", ar: "واصل — استمع للنموذج وحاول مرة أخرى." },
    practice: { en: "Replay the model, then record yourself again.", fr: "Réécoutez le modèle puis réenregistrez-vous.", ar: "أعد سماع النموذج ثم سجّل نفسك مجددًا." },
    again: { en: "Listen again and repeat the phrase three times.", fr: "Réécoutez et répétez la phrase trois fois.", ar: "استمع مجددًا وكرر العبارة ثلاث مرات." },
  } as const;

  const understood = score >= 85 ? L.great[locale] : score >= 60 ? L.good[locale] : L.retry[locale];
  const word = missed[0];
  return {
    understood,
    improvement: word && score < 85 ? { target: word, instruction: tipFor(word, locale) } : null,
    nextAction: score >= 85 ? L.practice[locale] : L.again[locale],
  };
}

export async function simmuSessionSummary(input: {
  attempts: { target: string; score: number }[];
  level: string;
  locale: "en" | "fr" | "ar";
}): Promise<SessionSummary> {
  const locale = input.locale === "ar" || input.locale === "fr" ? input.locale : "en";
  const attempts = (input.attempts ?? [])
    .slice(-15)
    .map((a) => ({ target: str(a.target, 200), score: Math.max(0, Math.min(100, Math.round(a.score || 0))) }))
    .filter((a) => a.target);
  const session = await getSession();
  if (session && attempts.length) {
    const ai = await nvidiaSessionSummary({ attempts, learnerLevel: str(input.level, 4) || "A1", replyLanguage: locale }).catch(() => null);
    if (ai) return ai;
  }
  const avg = attempts.length ? Math.round(attempts.reduce((n, a) => n + a.score, 0) / attempts.length) : 0;
  const weak = attempts.filter((a) => a.score < 70).length;
  return {
    summary: {
      en: `You completed ${attempts.length} attempts with an average intelligibility of ${avg}%.${weak ? ` ${weak} phrase${weak > 1 ? "s" : ""} need more work.` : ""}`,
      fr: `Vous avez fait ${attempts.length} essais avec ${avg}% d'intelligibilité moyenne.${weak ? ` ${weak} phrase${weak > 1 ? "s" : ""} à retravailler.` : ""}`,
      ar: `أكملت ${attempts.length} محاولات بمتوسط فهم ${avg}%.${weak ? ` ${weak} عبارة تحتاج مزيدًا من العمل.` : ""}`,
    }[locale],
    focus: weak ? (["consistency"] as string[]) : [],
    nextSteps: [
      { en: "Replay the weakest phrase slowly, then record it again.", fr: "Réécoutez la phrase la plus faible lentement, puis réenregistrez-la.", ar: "أعد سماع أضعف عبارة ببطء ثم سجّلها مجددًا." }[locale],
      { en: "Come back tomorrow for a scheduled review.", fr: "Revenez demain pour la révision programmée.", ar: "عُد غدًا لمراجعة مجدولة." }[locale],
    ],
  };
}
