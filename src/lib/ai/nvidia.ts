import "server-only";

// NVIDIA hosted inference (build.nvidia.com) — OpenAI-compatible chat
// completions. The Nemotron coach receives STRUCTURED evidence from the
// browser's speech recognizer and explains it; it never invents acoustic
// claims. Nothing about the learner's audio leaves our backend except the
// text transcript shown below.
const ENDPOINT = "https://integrate.api.nvidia.com/v1/chat/completions";
const MODEL = () => process.env.NVIDIA_MODEL ?? "nvidia/nemotron-3.5-lightning-30b-a3b";

const VL_MODEL = () => process.env.NVIDIA_VL_MODEL ?? "nvidia/nemotron-3.5-super-vl-120b-a12b";

export type WritingCheck = {
  score: number;
  corrected: string;
  issues: { wrong: string; fix: string; rule: string }[];
  comment: string;
};

export type WritingInput = {
  text: string;
  learnerLevel: string;
  replyLanguage: "en" | "fr" | "ar";
};

const WRITING_SYSTEM = `You are PALARIL, a writing coach for English learners.
Analyse the learner's sentence(s) for grammar, spelling and word choice.
Rules:
- Fix real errors only; keep the learner's own words where possible.
- List at most 3 issues, most important first. Give a plain one-line rule for each.
- Score 0-100 for correctness (not style, not accent).
- Reply in the requested language for "rule" and "comment"; keep "corrected", "wrong" and "fix" in English.
- Output ONLY valid JSON: {"score": number, "corrected": string, "issues": [{"wrong": string, "fix": string, "rule": string}], "comment": string}`;

export async function nvidiaWritingCheck(input: WritingInput): Promise<WritingCheck | null> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return null;
  const lang = { en: "English", fr: "French", ar: "Arabic" }[input.replyLanguage];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: MODEL(),
          messages: [
            { role: "system", content: WRITING_SYSTEM },
            { role: "user", content: JSON.stringify({ replyLanguage: lang, learnerLevel: input.learnerLevel, learnerText: input.text }) },
          ],
          temperature: 0.2,
          reasoning_effort: "low",
          max_tokens: 1200,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const raw = data.choices?.[0]?.message?.content?.trim();
      if (!raw) continue;
      const parsed = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()) as WritingCheck;
      if (typeof parsed.score !== "number") continue;
      parsed.issues = Array.isArray(parsed.issues) ? parsed.issues.slice(0, 3) : [];
      return parsed;
    } catch { /* retry once, then fallback */ }
  }
  return null;
}

export type HandwritingRead = { recognized: string; matchesTarget: boolean; comment: string };

// Vision check: the learner's ink strokes are rendered to PNG and read by a
// Nemotron vision-language model. The image is sent over TLS to NVIDIA's
// hosted endpoint only — it is never stored.
export async function nvidiaHandwritingCheck(input: {
  imageDataUrl: string;
  target: string;
  replyLanguage: "en" | "fr" | "ar";
}): Promise<HandwritingRead | null> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key || !input.imageDataUrl.startsWith("data:image/") || input.imageDataUrl.length > 3_500_000) return null;
  const lang = { en: "English", fr: "French", ar: "Arabic" }[input.replyLanguage];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: VL_MODEL(),
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `This is a learner's handwriting of the target word/phrase: "${input.target}". Read the handwriting. Reply ONLY in ${lang} as JSON: {"recognized": "<what the handwriting actually says, in English>", "matchesTarget": <true if it spells the target correctly>, "comment": "<one short ${lang} sentence about legibility>"}`,
                },
                { type: "image_url", image_url: { url: input.imageDataUrl } },
              ],
            },
          ],
          temperature: 0.1,
          reasoning_effort: "low",
          max_tokens: 900,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const raw = data.choices?.[0]?.message?.content?.trim();
      if (!raw) continue;
      const parsed = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()) as HandwritingRead;
      if (typeof parsed.recognized !== "string") continue;
      return { recognized: parsed.recognized, matchesTarget: !!parsed.matchesTarget, comment: String(parsed.comment ?? "") };
    } catch { /* retry once, then fallback */ }
  }
  return null;
}

// Whole-session speaking summary — reviews the run of attempts, not one phrase.
export type SessionSummary = { summary: string; focus: string[]; nextSteps: string[] };

const SUMMARY_SYSTEM = `You are SimmuAI, an encouraging speaking coach reviewing a learner's practice session.
You receive the list of attempts: target phrase + intelligibility score for each.
Rules:
- Find the REAL pattern across misses (e.g. recurring sound family, endings, long phrases) — never invent acoustic evidence.
- "focus": up to 2 short labels (sound/skill names). "nextSteps": up to 3 concrete actions.
- Reply in the requested language. Output ONLY valid JSON: {"summary": string, "focus": [string], "nextSteps": [string]}`;

export async function nvidiaSessionSummary(input: {
  attempts: { target: string; score: number }[];
  learnerLevel: string;
  replyLanguage: "en" | "fr" | "ar";
}): Promise<SessionSummary | null> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key || !input.attempts.length) return null;
  const lang = { en: "English", fr: "French", ar: "Arabic" }[input.replyLanguage];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: MODEL(),
          messages: [
            { role: "system", content: SUMMARY_SYSTEM },
            { role: "user", content: JSON.stringify({ replyLanguage: lang, learnerLevel: input.learnerLevel, attempts: input.attempts.slice(-15) }) },
          ],
          temperature: 0.3,
          reasoning_effort: "low",
          max_tokens: 1100,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const raw = data.choices?.[0]?.message?.content?.trim();
      if (!raw) continue;
      const parsed = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()) as SessionSummary;
      if (typeof parsed.summary !== "string") continue;
      parsed.focus = (parsed.focus ?? []).slice(0, 2);
      parsed.nextSteps = (parsed.nextSteps ?? []).slice(0, 3);
      return parsed;
    } catch { /* retry once */ }
  }
  return null;
}

// Writing improver — shows the learner's own text at two levels.
export type RewriteResult = { simpler: string; richer: string; notes: string[] };

const REWRITE_SYSTEM = `You are PALARIL, a writing coach. Rewrite the learner's text twice:
1. "simpler": easy, correct A1-A2 English — short sentences, common words.
2. "richer": natural B1-B2 English — better flow and word choice, same meaning.
"notes": up to 3 short lessons explaining what improved (in the requested language).
Keep "simpler"/"richer" in English. Output ONLY valid JSON: {"simpler": string, "richer": string, "notes": [string]}`;

export async function nvidiaRewrite(input: WritingInput): Promise<RewriteResult | null> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return null;
  const lang = { en: "English", fr: "French", ar: "Arabic" }[input.replyLanguage];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: MODEL(),
          messages: [
            { role: "system", content: REWRITE_SYSTEM },
            { role: "user", content: JSON.stringify({ replyLanguage: lang, learnerLevel: input.learnerLevel, learnerText: input.text }) },
          ],
          temperature: 0.4,
          reasoning_effort: "low",
          max_tokens: 1400,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const raw = data.choices?.[0]?.message?.content?.trim();
      if (!raw) continue;
      const parsed = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()) as RewriteResult;
      if (typeof parsed.simpler !== "string" || typeof parsed.richer !== "string") continue;
      parsed.notes = (parsed.notes ?? []).slice(0, 3);
      return parsed;
    } catch { /* retry once */ }
  }
  return null;
}

export type CoachInput = {
  targetText: string;
  recognizedText: string;
  matchPercent: number;
  missedWords: string[];
  learnerLevel: string;
  replyLanguage: "en" | "fr" | "ar";
};

export type CoachFeedback = {
  understood: string;
  improvement: { target: string; instruction: string } | null;
  nextAction: string;
};

const SYSTEM = `You are SimmuAI, an encouraging pronunciation coach for English learners.
You receive structured evidence from a speech recognizer (target phrase, what was heard, word-level misses, learner CEFR level).
Rules:
- Explain the evidence; never invent acoustic claims (no "your /θ/ sounded X" unless the missed word implies it).
- Give ONE specific improvement max. Keep it kind, short, level-appropriate.
- Reply in the requested language.
- Output ONLY valid JSON: {"understood": string, "improvement": {"target": string, "instruction": string} | null, "nextAction": string}`;

export async function nvidiaCoach(input: CoachInput): Promise<CoachFeedback | null> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return null;
  const lang = { en: "English", fr: "French", ar: "Arabic" }[input.replyLanguage];

  // The model occasionally answers with reasoning only; one retry is cheap.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: MODEL(),
          messages: [
            { role: "system", content: SYSTEM },
            {
              role: "user",
              content: JSON.stringify({
                replyLanguage: lang,
                targetText: input.targetText,
                recognizedText: input.recognizedText || "(nothing recognized)",
                matchPercent: input.matchPercent,
                missedWords: input.missedWords,
                learnerLevel: input.learnerLevel,
              }),
            },
          ],
          temperature: 0.3,
          // Nemotron 3.x emits reasoning_content before the reply — cap the
          // thinking and keep headroom for the JSON payload.
          reasoning_effort: "low",
          max_tokens: 1200,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const raw = data.choices?.[0]?.message?.content?.trim();
      if (!raw) continue;
      const parsed = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()) as CoachFeedback;
      if (typeof parsed.understood !== "string") continue;
      return parsed;
    } catch {
      // timeout/network — try once more, then fall back to authored feedback.
    }
  }
  return null;
}
