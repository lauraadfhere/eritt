// The published lesson library, generated from EXPNESION/ls_p1.md + ls_p2.md
// by `npm run lessons:build`. Safe on server and client.
import catalogue from "@/content/lessons.json";
import extra from "@/content/lessons-extra.json";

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

// Main catalogue + extra lessons (scripts/build-extra-lessons.mjs). Extra
// lessons fill planned index slots (L23–L30) and add new ones (L31+).
const extraLessons = extra.lessons as Lesson[];
export const lessons = [...(catalogue.lessons as Lesson[]), ...extraLessons.filter((x) => !catalogue.lessons.some((l) => l.id === x.id))];
const baseIndex = catalogue.index as IndexEntry[];
const entry = (l: Lesson): IndexEntry => ({ id: l.id, title: l.title, cefr: l.cefr, track: l.track, roles: l.roles, slug: l.slug, available: true });
export const lessonIndex: IndexEntry[] = [
  ...baseIndex.map((e) => {
    const x = extraLessons.find((l) => l.id === e.id);
    return x && !e.available ? entry(x) : e;
  }),
  ...extraLessons.filter((l) => !baseIndex.some((e) => e.id === l.id)).map(entry),
];
export const paths = [...(catalogue.paths as LearningPath[]), ...(extra.paths as LearningPath[])];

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
  if (profile.ageStage === "little" || profile.ageStage === "explorer") return paths.find((p) => p.id === "kids-and-explorers")!;
  if (profile.cefrCurrent === "B2" || profile.cefrCurrent === "C1") return paths.find((p) => p.id === "upper-level-b2")!;
  if (profile.goal === "travel") return paths.find((p) => p.id === "travel-and-daily-life")!;
  if (profile.ageStage === "teen" || profile.goal === "school" || profile.goal === "exam" || profile.mode === "exam")
    return paths.find((p) => p.id === "school-and-exams")!;
  if (profile.goal === "job" || profile.goal === "trade" || profile.mode === "career") return paths.find((p) => p.id === "work-and-trades")!;
  if (profile.cefrCurrent && profile.cefrCurrent !== "A1") return paths.find((p) => p.id === "everyday-algeria-a2")!;
  return paths[0];
}

export function slugForId(id: string) {
  return byId.get(id)?.slug ?? null;
}
