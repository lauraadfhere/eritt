// Lenient answer matching for typed exercises (shared by the lesson player and
// the server, which re-scores the exit check itself).
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\*|_|"|\u201c|\u201d|[.!?,;:()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matches(typed: string, answer: string) {
  const a = normalize(answer);
  const t = normalize(typed);
  if (!t) return false;
  if (!a) return true; // open task: any honest attempt counts
  if (a === "correct") return /^(correct|yes|true|ok|right|oui|vrai|نعم|صحيح)/.test(t);
  if (t === a) return true;
  // Accept "I'm" / "I am" style contraction differences.
  const expand = (x: string) => x.replace(/\bi'm\b/g, "i am").replace(/\bit's\b/g, "it is").replace(/n't\b/g, " not").replace(/'re\b/g, " are");
  if (expand(t) === expand(a)) return true;
  // Answers with alternatives: "morning / evening", "a / an".
  const alternatives = a.split(/\s\/\s|\bor\b/).map((x) => x.trim()).filter(Boolean);
  if (alternatives.length > 1 && alternatives.every((alt) => t.includes(alt))) return true;
  return a.length > 6 && (t.includes(a) || (t.length > 6 && a.includes(t) && t.length / a.length > 0.6));
}
