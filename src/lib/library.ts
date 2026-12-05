// The published lesson library, generated from EXPNESION/ls_p1.md + ls_p2.md
// by `npm run lessons:build`. Safe on server and client.
import catalogue from "@/content/lessons.json";

export type LessonStep = { n: number; name: string; duration: string; note: string; body: string };
export type CheckItem = { prompt: string; answer: string };
export type Lesson = {
  id: string;
  slug: string;
  title: string;
  cefr: string;
  level: string;
  ageStages: string[];
  track: string;
  modes: string[];
  duration: string;
  minutes: number;
  localContext: string;
  curriculum: string;
  activities: string;
  roles: string[];
  roleMap: { label: string; text: string }[];
  objectives: string[];
  vocabHeader: string[];
  vocabulary: { en: string; ar: string; fr: string }[];
  steps: LessonStep[];
  dialogue: { speaker: string; line: string }[];
  practice: CheckItem[];
  exitCheck: CheckItem[];
  notes: { label: string; body: string }[];
};
export type IndexEntry = { id: string; title: string; cefr: string; track: string; roles: string[]; slug: string | null; available: boolean };
export type LearningPath = { id: string; name: string; audience: string; lessons: string[] };

export const lessons = catalogue.lessons as Lesson[];
export const lessonIndex = catalogue.index as IndexEntry[];
export const paths = catalogue.paths as LearningPath[];

const bySlug = new Map(lessons.map((l) => [l.slug, l]));
const byId = new Map(lessons.map((l) => [l.id, l]));

export const getLesson = (slugOrId: string) => bySlug.get(slugOrId) ?? byId.get(slugOrId.toUpperCase()) ?? null;
export const lessonById = (id: string) => byId.get(id) ?? null;
export const indexById = (id: string) => lessonIndex.find((e) => e.id === id) ?? null;
export const DEMO_LESSON = lessons[0];

export const LEVELS = ["A1", "A2", "B1", "B2"] as const;
export const tracks = [...new Set(lessonIndex.map((e) => e.track))];

export function lessonsForLevel(level: string) {
  return lessonIndex.filter((e) => e.cefr.startsWith(level));
}

// Recommended path for a learner profile (errit.md §5 onboarding, ls_p1 §2).
export function pathFor(profile: { ageStage?: string | null; goal?: string | null; cefrCurrent?: string | null; mode?: string | null }) {
  if (profile.ageStage === "teen" || profile.goal === "school" || profile.goal === "exam" || profile.mode === "exam")
    return paths.find((p) => p.id === "school-and-exams")!;
  if (profile.goal === "job" || profile.goal === "trade" || profile.mode === "career") return paths.find((p) => p.id === "work-and-trades")!;
  if (profile.cefrCurrent && profile.cefrCurrent !== "A1") return paths.find((p) => p.id === "everyday-algeria-a2")!;
  return paths[0];
}

export function slugForId(id: string) {
  return byId.get(id)?.slug ?? null;
}
