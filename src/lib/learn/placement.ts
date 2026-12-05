import type { Cefr } from "@/lib/types";
import type { Localized } from "@/lib/content/types";

// Short placement test (errit.md §5.1 step 5): 12 items from A1 to B2, all set
// in Algerian situations. Scored on the server only.
export type PlacementItem = { level: Cefr; prompt: string; hint: Localized; options: string[]; answer: number };

export const placementItems: PlacementItem[] = [
  { level: "A1", prompt: "Hello! My name ___ Lina.", hint: { ar: "التعريف بالنفس", en: "Introducing yourself", fr: "Se présenter" }, options: ["am", "is", "are"], answer: 1 },
  { level: "A1", prompt: "I ___ from Oran.", hint: { ar: "من أين أنت", en: "Where you are from", fr: "D'où vous venez" }, options: ["am", "is", "be"], answer: 0 },
  { level: "A1", prompt: "How much ___ the bread? — 30 dinars.", hint: { ar: "الأسعار", en: "Prices", fr: "Les prix" }, options: ["are", "is", "do"], answer: 1 },
  { level: "A2", prompt: "Yesterday we ___ the tram to the university.", hint: { ar: "الماضي البسيط", en: "Past simple", fr: "Prétérit" }, options: ["take", "took", "taken"], answer: 1 },
  { level: "A2", prompt: "Can I ___ a coffee and a croissant, please?", hint: { ar: "الطلب في المقهى", en: "Ordering at a café", fr: "Commander au café" }, options: ["have", "having", "to have"], answer: 0 },
  { level: "A2", prompt: "The pharmacy is ___ the post office and the bank.", hint: { ar: "حروف المكان", en: "Prepositions of place", fr: "Prépositions de lieu" }, options: ["between", "among", "at"], answer: 0 },
  { level: "B1", prompt: "If it rains tomorrow, we ___ the trip to Tipaza.", hint: { ar: "الجملة الشرطية", en: "First conditional", fr: "Conditionnel" }, options: ["cancel", "will cancel", "would cancel"], answer: 1 },
  { level: "B1", prompt: "I have lived in Constantine ___ 2019.", hint: { ar: "المضارع التام", en: "Present perfect", fr: "Present perfect" }, options: ["for", "since", "from"], answer: 1 },
  { level: "B1", prompt: "The brakes ___ checked before the car leaves the garage.", hint: { ar: "المبني للمجهول", en: "Passive voice", fr: "Voix passive" }, options: ["must be", "must", "must being"], answer: 0 },
  { level: "B2", prompt: "Had we known about the delay, we ___ an earlier flight.", hint: { ar: "الشرط الثالث", en: "Third conditional", fr: "Conditionnel passé" }, options: ["would book", "would have booked", "had booked"], answer: 1 },
  { level: "B2", prompt: "The proposal was rejected, ___ the client liked the design.", hint: { ar: "أدوات الربط", en: "Linking words", fr: "Connecteurs" }, options: ["despite", "although", "because of"], answer: 1 },
  { level: "B2", prompt: "Choose the most polite reply to a buyer: \"Your price is too high.\"", hint: { ar: "التفاوض المهني", en: "Professional negotiation", fr: "Négociation" }, options: ["No, it is not.", "I understand. Would a larger order make a lower price possible?", "Then buy somewhere else."], answer: 1 },
];

export function scorePlacement(answers: number[]): { score: number; level: Cefr } {
  const score = placementItems.reduce((t, item, i) => t + (answers[i] === item.answer ? 1 : 0), 0);
  const level: Cefr = score <= 3 ? "A1" : score <= 6 ? "A2" : score <= 9 ? "B1" : "B2";
  return { score, level };
}
