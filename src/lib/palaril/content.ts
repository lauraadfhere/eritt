import type { Localized } from "@/lib/content/types";

// PALARIL content — typing prompts (speed + accuracy drills) and
// handwriting targets (copy-the-word sets). Prompts stay English.

export type TypingPrompt = { id: string; text: string; level: string };

export const TYPING_PROMPTS: TypingPrompt[] = [
  { id: "t1", level: "A1", text: "My name is Sara and I like English." },
  { id: "t2", level: "A1", text: "The cat is on the mat." },
  { id: "t3", level: "A1", text: "I have a pen and a book." },
  { id: "t4", level: "A2", text: "Every morning I drink tea and read the news." },
  { id: "t5", level: "A2", text: "Can you tell me where the library is?" },
  { id: "t6", level: "A2", text: "We are going to visit my grandmother this weekend." },
  { id: "t7", level: "B1", text: "Learning a language takes practice, patience and a little courage." },
  { id: "t8", level: "B1", text: "The weather forecast says it will rain tomorrow afternoon." },
  { id: "t9", level: "B1", text: "She has been studying English for two years and speaks confidently." },
  { id: "t10", level: "B2", text: "Although the task seemed difficult at first, we managed to finish it on time." },
  { id: "t11", level: "B2", text: "Technology has changed the way people communicate with each other." },
  { id: "t12", level: "B2", text: "If I had known about the meeting earlier, I would have attended it." },
];

// Handwriting targets — short word sets, from easy letters to joined words.
export const WRITE_SETS: { id: string; title: Localized; words: string[] }[] = [
  {
    id: "letters", title: { ar: "حروف أساسية", en: "Core letters", fr: "Lettres de base" },
    words: ["cat", "sun", "pen", "book"],
  },
  {
    id: "tricky", title: { ar: "حروف صعبة", en: "Tricky shapes", fr: "Formes difficiles" },
    words: ["quick", "jump", "zebra", "whale"],
  },
  {
    id: "words", title: { ar: "كلمات يومية", en: "Everyday words", fr: "Mots du quotidien" },
    words: ["hello", "thank you", "please", "English"],
  },
  {
    id: "sentence", title: { ar: "جملة قصيرة", en: "Short sentence", fr: "Phrase courte" },
    words: ["I like tea.", "This is fun.", "Good morning!"],
  },
];
