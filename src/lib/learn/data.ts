import "server-only";
import { randomInt } from "node:crypto";
import { Query, audit, count, create, first, list, notify, update, type Row } from "@/lib/db";
import { lessons, lessonById, paths, type Lesson } from "@/lib/library";
import type { ActivityEvent, Certificate, Cefr, LessonProgress, Profile, ReviewItem } from "@/lib/types";

const DAY = 86_400_000;

export async function progressFor(profileId: string) {
  return list<LessonProgress>("lesson_progress", [Query.equal("profileId", profileId), Query.limit(500)]);
}

export function progressMap(rows: Row<LessonProgress>[]) {
  return new Map(rows.map((r) => [r.lessonId, r]));
}

async function progressRow(profileId: string, lessonId: string) {
  return first<LessonProgress>("lesson_progress", [Query.equal("profileId", profileId), Query.equal("lessonId", lessonId)]);
}

export async function saveStep(profileId: string, lessonId: string, step: number) {
  const row = await progressRow(profileId, lessonId);
  if (!row) {
    return create<LessonProgress>("lesson_progress", {
      profileId,
      lessonId,
      status: "started",
      step,
      attempts: 0,
      score: null,
      timeSec: 0,
      weakItems: [],
      completedAt: null,
      nextReview: null,
    });
  }
  if (step > row.step) return update<LessonProgress>("lesson_progress", row.$id, { step });
  return row;
}

function nextStreak(profile: Profile, now: Date) {
  if (!profile.lastActiveAt) return 1;
  const last = new Date(profile.lastActiveAt);
  const days = Math.floor(now.setHours(0, 0, 0, 0) / DAY) - Math.floor(new Date(last).setHours(0, 0, 0, 0) / DAY);
  if (days === 0) return Math.max(1, profile.streakDays);
  if (days === 1) return profile.streakDays + 1;
  return 1;
}

export async function completeLesson(profile: Row<Profile>, lesson: Lesson, score: number, weakItems: string[], timeSec: number) {
  const now = new Date();
  const row = await progressRow(profile.$id, lesson.id);
  const data = {
    status: "completed" as const,
    step: 8,
    score,
    weakItems: weakItems.slice(0, 20).map((w) => w.slice(0, 80)),
    completedAt: now.toISOString(),
    nextReview: new Date(now.getTime() + DAY).toISOString(),
  };
  if (row) await update<LessonProgress>("lesson_progress", row.$id, { ...data, attempts: row.attempts + 1, timeSec: row.timeSec + timeSec });
  else await create<LessonProgress>("lesson_progress", { profileId: profile.$id, lessonId: lesson.id, attempts: 1, timeSec, ...data });

  const firstTime = !row || row.status !== "completed";
  const streakDays = nextStreak(profile, new Date());
  await update<Profile>("profiles", profile.$id, {
    xp: profile.xp + (firstTime ? 20 : 5) + Math.round(score * 10),
    streakDays,
    lastActiveAt: now.toISOString(),
  });
  await seedReviewItems(profile, lesson);
  const issued = await issueCompletionCertificates(profile);
  return { firstTime, issued, streakDays };
}

// Smart daily tracking — one write per profile per day keeps lastActiveAt and
// the streak honest without writes on every request. Returns true when the
// activity date rolled over.
export async function touchActivity(profile: Row<Profile>): Promise<boolean> {
  const now = new Date();
  if (profile.lastActiveAt && new Date(profile.lastActiveAt).toDateString() === now.toDateString()) return false;
  await update<Profile>("profiles", profile.$id, {
    streakDays: nextStreak(profile, now),
    lastActiveAt: now.toISOString(),
  });
  return true;
}

// Typed activity events — one row per (profile, day, type, ref) with repeat
// visits folded into `hits`, so the day stays a compact activity picture:
// which kinds of learning happened (review, practice, lesson views, …).
export async function logActivityEvent(profile: Row<Profile>, type: string, refKey?: string | null): Promise<void> {
  const dayKey = new Date().toISOString().slice(0, 10);
  const ref = refKey?.slice(0, 120) ?? null;
  const existing = await first<ActivityEvent>("activity_events", [
    Query.equal("profileId", profile.$id),
    Query.equal("dayKey", dayKey),
    Query.equal("type", type.slice(0, 24)),
    ref ? Query.equal("refKey", ref) : Query.isNull("refKey"),
    Query.limit(1),
  ]);
  if (existing) {
    await update<ActivityEvent>("activity_events", existing.$id, { hits: (existing.hits ?? 1) + 1 });
    return;
  }
  await create<ActivityEvent>("activity_events", {
    profileId: profile.$id,
    type: type.slice(0, 24),
    refKey: ref,
    dayKey,
    hits: 1,
  });
}

// Vocabulary enters spaced repetition when a lesson is completed (errit.md §10.5).
async function seedReviewItems(profile: Row<Profile>, lesson: Lesson) {
  const existing = await list<ReviewItem>("review_items", [
    Query.equal("profileId", profile.$id),
    Query.equal("lessonId", lesson.id),
    Query.limit(100),
  ]);
  const have = new Set(existing.map((e) => e.itemKey));
  const support = profile.supportLanguage === "fr" ? "fr" : "ar";
  const due = new Date(Date.now() + DAY).toISOString();
  for (const v of lesson.vocabulary) {
    const itemKey = `${lesson.id}:${v.en}`.slice(0, 120);
    if (have.has(itemKey)) continue;
    await create<ReviewItem>("review_items", {
      profileId: profile.$id,
      itemKey,
      lessonId: lesson.id,
      front: v.en.slice(0, 200),
      back: (support === "fr" ? v.fr : v.ar).slice(0, 300),
      ease: 2.5,
      intervalDays: 0,
      reps: 0,
      lapses: 0,
      dueAt: due,
    });
  }
}

export async function dueReviews(profileId: string, limit = 20) {
  return list<ReviewItem>("review_items", [
    Query.equal("profileId", profileId),
    Query.lessThanEqual("dueAt", new Date().toISOString()),
    Query.orderAsc("dueAt"),
    Query.limit(limit),
  ]);
}

// Three server-side counts instead of downloading every review row.
export async function reviewCounts(profileId: string) {
  const mine = Query.equal("profileId", profileId);
  const [total, due, mastered] = await Promise.all([
    count("review_items", [mine]),
    count("review_items", [mine, Query.lessThanEqual("dueAt", new Date().toISOString())]),
    count("review_items", [mine, Query.greaterThanEqual("intervalDays", 21)]),
  ]);
  return { total, due, mastered };
}

// SM-2 with four buttons: 0 again, 1 hard, 2 good, 3 easy.
export function schedule(item: ReviewItem, quality: 0 | 1 | 2 | 3) {
  const q = [1, 3, 4, 5][quality];
  let { ease, intervalDays, reps, lapses } = item;
  if (q < 3) {
    reps = 0;
    lapses += 1;
    intervalDays = 0;
  } else {
    reps += 1;
    intervalDays = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(intervalDays * ease);
    if (quality === 3) intervalDays = Math.round(intervalDays * 1.3) || 2;
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  const dueAt = new Date(Date.now() + (intervalDays === 0 ? 10 * 60_000 : intervalDays * DAY)).toISOString();
  return { ease: Number(ease.toFixed(2)), intervalDays, reps, lapses, dueAt };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function makeCode(prefix = "ILE") {
  const part = () => Array.from({ length: 4 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
  return `${prefix}-${part()}-${part()}`;
}

const cefrRank = (c: string) => ["A1", "A2", "B1", "B2", "C1", "C2"].indexOf(c.slice(0, 2));

// Level 1 completion certificate (errit.md §16.2): every published lesson of a path done.
export async function issueCompletionCertificates(profile: Row<Profile>) {
  const done = new Set((await progressFor(profile.$id)).filter((p) => p.status === "completed").map((p) => p.lessonId));
  const certs = await list<Certificate>("certificates", [Query.equal("profileId", profile.$id), Query.limit(100)]);
  const issued: Row<Certificate>[] = [];
  for (const path of paths) {
    const available = path.lessons.filter((id) => lessonById(id));
    if (!available.length || !available.every((id) => done.has(id))) continue;
    if (certs.some((c) => c.pathId === path.id && c.type === "completion")) continue;
    const level = available.map((id) => lessonById(id)!.cefr.slice(0, 2)).sort((a, b) => cefrRank(b) - cefrRank(a))[0] as Cefr;
    const cert = await create<Certificate>("certificates", {
      profileId: profile.$id,
      holderName: profile.name,
      type: "completion",
      level,
      pathId: path.id,
      code: makeCode(),
      status: "valid",
      proctored: false,
      issuedBy: null,
      revokedReason: null,
    });
    issued.push(cert);
    await audit("system", "cert.issue.completion", "certificate", cert.$id, { path: path.id, profile: profile.$id });
    const notifyUser = profile.managedBy ?? profile.userId;
    if (notifyUser) await notify(notifyUser, "certificate", `Certificate issued: ${path.name}`, cert.code, "/certificates");
  }
  return issued;
}

export async function certificatesFor(profileId: string) {
  return list<Certificate>("certificates", [Query.equal("profileId", profileId), Query.orderDesc("$createdAt"), Query.limit(50)]);
}

export async function certificateByCode(code: string) {
  return first<Certificate>("certificates", [Query.equal("code", code.trim().toUpperCase())]);
}

export function summarize(progress: Row<LessonProgress>[]) {
  const completed = progress.filter((p) => p.status === "completed");
  const scores = completed.map((p) => p.score ?? 0);
  return {
    completed: completed.length,
    started: progress.length - completed.length,
    available: lessons.length,
    avgScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 0,
    minutes: Math.round(progress.reduce((t, p) => t + p.timeSec, 0) / 60),
  };
}
