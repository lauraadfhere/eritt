// The guided English course (A1–A2+), generated from EXPNESION/english_course/
// by `npm run course:build`. Safe on server and client.
import catalogue from "@/content/course.json";

export type CourseVocab = { term: string; meaning: string };
export type CourseCompanionKind = "speaking" | "listening" | "reading" | "games";
export type CourseCompanion = { title: string; md: string };
export type CourseUnit = {
  n: number;
  slug: string;
  title: string;
  cefr: string;
  grammar: string;
  speakingFocus: string;
  objectives: string[];
  vocabulary: CourseVocab[];
  grammarTitle: string | null;
  grammarMd: string;
  expressions: string[];
  tasksMd: string;
  miniProject: { title: string; body: string } | null;
  selfCheck: string[];
  answerKeyMd: string | null;
  companions: Record<CourseCompanionKind, CourseCompanion | null>;
};
export type Course = {
  title: string;
  level: string;
  unitCount: number;
  howToUseMd: string;
  finalReviewMd: string | null;
  units: CourseUnit[];
};

export const course = catalogue as Course;
export const courseUnits = course.units;

const bySlug = new Map(courseUnits.map((u) => [u.slug, u]));
const byN = new Map(courseUnits.map((u) => [u.n, u]));

export const getUnit = (slug: string) => bySlug.get(slug) ?? null;
export const unitByN = (n: number) => byN.get(n) ?? null;

export const COMPANION_LABELS: Record<CourseCompanionKind, { ar: string; en: string; fr: string }> = {
  speaking: { ar: "التحدث", en: "Speaking", fr: "Expression orale" },
  listening: { ar: "الاستماع والنطق", en: "Listening & pronunciation", fr: "Écoute & prononciation" },
  reading: { ar: "القراءة والكتابة", en: "Reading & writing", fr: "Lecture & écriture" },
  games: { ar: "ألعاب وأنشطة جماعية", en: "Games & group work", fr: "Jeux & travail de groupe" },
};
