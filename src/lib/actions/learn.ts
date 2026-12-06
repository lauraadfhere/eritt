"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { routing } from "@/i18n/routing";
import { ACTIVE_PROFILE_COOKIE, getSession, requirePermission, requireSession } from "@/lib/session";
import { readGuestProfile, writeGuestProfile } from "@/lib/learner/profile";
import { isAgeStage, isGoal, isMode, WILAYAS } from "@/lib/learn/taxonomy";
import { scorePlacement, placementItems } from "@/lib/learn/placement";
import { completeLesson, logActivityEvent, reviewCounts, saveStep, schedule, touchActivity } from "@/lib/learn/data";
import { matches } from "@/lib/learn/check";
import { loadWeekPlan } from "@/lib/learn/planner";
import { getLesson, slugForId } from "@/lib/library";
import { can, SELF_SERVICE_ROLES, type Role } from "@/lib/rbac";
import { createAdminClient } from "@/lib/appwrite/server";
import { Query, audit, create, first, get, list, notify, update } from "@/lib/db";
import type { ClassRow, DataRequest, Profile, ReviewItem, RoleRequest, Submission, Subscription, Voucher, Notification } from "@/lib/types";

const loc = (v: FormDataEntryValue | null) =>
  routing.locales.includes(v as (typeof routing.locales)[number]) ? (v as string) : routing.defaultLocale;
const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);

// Onboarding step 1: age stage, goal, profession, name (errit.md §5.1).
export async function saveOnboardingProfile(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const age = str(formData, "age");
  const goal = str(formData, "goal");
  if (!isAgeStage(age) || !isGoal(goal)) redirect(`/${locale}/setup/profile?error=missing`);
  if (age === "little" || age === "explorer") redirect(`/${locale}/parent?child=1`);
  const name = str(formData, "name", 80);
  const profession = str(formData, "profession", 60);
  const wilaya = str(formData, "wilaya", 40);

  const session = await getSession();
  if (session) {
    await update<Profile>("profiles", session.profile.$id, {
      name: name || session.profile.name,
      ageStage: age,
      goal,
      profession: profession || null,
      wilaya: WILAYAS.includes(wilaya) ? wilaya : null,
    });
  } else {
    await writeGuestProfile({ ...(await readGuestProfile()), name: name || undefined, age, goal, profession: profession || undefined });
  }
  redirect(`/${locale}/setup/placement`);
}

export async function submitPlacement(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const answers = placementItems.map((_, i) => Number(formData.get(`q${i}`)));
  if (answers.some((a) => !Number.isInteger(a))) redirect(`/${locale}/setup/placement?error=missing`);
  const { score, level } = scorePlacement(answers);

  const session = await getSession();
  if (session) {
    await create("placements", { profileId: session.active.$id, score, total: placementItems.length, level, answers: JSON.stringify(answers) });
    await update<Profile>("profiles", session.active.$id, { cefrCurrent: level, placementScore: score });
  } else {
    await writeGuestProfile({ ...(await readGuestProfile()), level, score });
  }
  redirect(`/${locale}/setup/result?score=${score}&level=${level}`);
}

export async function saveMode(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const mode = str(formData, "mode");
  if (!isMode(mode)) redirect(`/${locale}/setup/mode?error=missing`);
  const minutes = Number(formData.get("minutes")) || null;
  const session = await getSession();
  if (session) {
    await update<Profile>("profiles", session.active.$id, { mode, dailyMinutes: minutes, onboarded: true });
    redirect(`/${locale}/dashboard`);
  }
  await writeGuestProfile({ ...(await readGuestProfile()), mode });
  redirect(`/${locale}/register?from=setup`);
}

// Lesson player: remember the furthest step reached.
export async function recordStep(lessonId: string, step: number) {
  const session = await getSession();
  if (!session || !getLesson(lessonId) || step < 1 || step > 8) return;
  await saveStep(session.active.$id, lessonId, step);
}

export type ExitResult = { ok: true; correct: boolean[]; score: number; firstTime: boolean; certificates: string[] } | { ok: false; reason: "guest" | "invalid" };

// The exit check is re-scored here; the client score is never trusted.
export async function submitExitCheck(lessonId: string, answers: string[], timeSec: number): Promise<ExitResult> {
  const lesson = getLesson(lessonId);
  if (!lesson) return { ok: false, reason: "invalid" };
  const correct = lesson.exitCheck.map((item, i) => matches(String(answers[i] ?? "").slice(0, 300), item.answer));
  const score = correct.length ? correct.filter(Boolean).length / correct.length : 1;
  const session = await getSession();
  if (!session) return { ok: false, reason: "guest" };
  const weak = lesson.exitCheck.filter((_, i) => !correct[i]).map((item) => item.prompt);
  const { firstTime, issued, streakDays } = await completeLesson(session.active, lesson, score, weak, Math.max(0, Math.min(7200, Math.round(timeSec))));
  if (firstTime) {
    const xp = 20 + Math.round(score * 10);
    await notify(session.user.id, "lesson", `Lesson complete: ${lesson.title}`, `${Math.round(score * 100)}% on the exit check · +${xp} XP`, `/lessons/${slugForId(lesson.id)}`);
  }
  if ([3, 7, 14, 30, 60].includes(streakDays)) {
    await notify(session.user.id, "streak", `${streakDays}-day streak`, "Your daily learning is compounding — keep it going.", "/progress");
  }
  revalidatePath("/[locale]/dashboard", "page");
  return { ok: true, correct, score, firstTime, certificates: issued.map((c) => c.code) };
}

// Smart activity tracking — one profile write per day (streak + lastActiveAt),
// a typed activity event for the page being visited, plus a deduped review
// reminder so learners get at most one nudge per day.
export async function trackActivity(type = "visit", refKey?: string) {
  const session = await getSession();
  if (!session) return { ok: false };
  const changed = await touchActivity(session.active);
  try {
    await logActivityEvent(session.active, type, refKey);
  } catch {
    // Activity logging must never break the page — the collection may not
    // exist yet until `npm run appwrite:setup` is re-run.
  }
  if (changed) {
    // Smart daily nudges on the first visit of the day — each kind at most
    // once per day: due reviews, today's plan digest, upcoming deadlines.
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const once = async (kind: string, title: string, body: string, href: string) => {
      const existing = await first<Notification>("notifications", [
        Query.equal("userId", session.user.id),
        Query.equal("kind", kind),
        Query.greaterThanEqual("$createdAt", dayStart.toISOString()),
        Query.limit(1),
      ]);
      if (!existing) await notify(session.user.id, kind, title, body, href);
    };
    const reviews = await reviewCounts(session.active.$id);
    if (reviews.due > 0) await once("review", `${reviews.due} words due for review`, "A short session keeps your streak — and your memory — strong.", "/review");
    try {
      const plan = await loadWeekPlan(session.active);
      const left = plan.today.tasks.filter((t) => !t.done);
      if (left.length) {
        const minutes = left.reduce((n, t) => n + t.minutes, 0);
        await once("plan", `Today's plan: ${left.length} tasks · ${minutes} min`, left.slice(0, 3).map((t) => t.title).join(" · "), "/planner");
      }
      const idx = plan.days.findIndex((d) => d.isToday);
      const due = plan.days
        .slice(idx, idx + 2)
        .flatMap((d, i) => d.tasks.filter((t) => t.kind === "assignment" && !t.done).map((t) => ({ t, when: i === 0 ? "today" : "tomorrow" })));
      if (due.length) await once("deadline", `Assignment due ${due[0].when}: ${due[0].t.title}`, due.length > 1 ? `+${due.length - 1} more due soon` : "Finish it before the deadline.", due[0].t.href);
    } catch {
      // Planner data is best-effort for nudges.
    }
  }
  return { ok: true, changed };
}

export type SubmitResult = { ok: boolean; reason?: "guest" | "empty" | "sent" };

// Output / speaking transcript goes to the teacher queue (W02).
export async function submitWork(lessonId: string, kind: "output" | "speaking" | "writing", body: string): Promise<SubmitResult> {
  const session = await getSession();
  if (!session) return { ok: false, reason: "guest" };
  const text = body.trim().slice(0, 8000);
  if (!text || !getLesson(lessonId)) return { ok: false, reason: "empty" };
  const klass = await first<ClassRow>("classes", [Query.contains("learnerIds", session.active.$id), Query.equal("archived", false)]);
  const assignment = klass
    ? await first<{ $id: string }>("assignments", [Query.equal("classId", klass.$id), Query.equal("lessonId", lessonId)])
    : null;
  await create<Submission>("submissions", {
    assignmentId: assignment?.$id ?? null,
    classId: klass?.$id ?? null,
    profileId: session.active.$id,
    lessonId,
    kind,
    body: text,
    aiScore: null,
    grade: null,
    feedback: null,
    status: "submitted",
    reviewedBy: null,
    reviewedAt: null,
  });
  if (klass) await notify(klass.teacherId, "submission", `New ${kind} submission`, `${session.active.name} · ${lessonId}`, "/teach/submissions");
  return { ok: true, reason: "sent" };
}

export async function gradeReview(itemId: string, quality: 0 | 1 | 2 | 3) {
  const session = await requireSession();
  const item = await get<ReviewItem>("review_items", itemId);
  if (!item || item.profileId !== session.active.$id || ![0, 1, 2, 3].includes(quality)) return { ok: false };
  await update<ReviewItem>("review_items", item.$id, schedule(item, quality));
  return { ok: true };
}

export async function joinClass(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("class.join");
  const code = str(formData, "code", 12).toUpperCase();
  const klass = await first<ClassRow>("classes", [Query.equal("joinCode", code), Query.equal("archived", false)]);
  if (!klass) redirect(`/${locale}/profile?class=notfound`);
  if (!klass.learnerIds.includes(session.active.$id)) {
    await update<ClassRow>("classes", klass.$id, { learnerIds: [...klass.learnerIds, session.active.$id] });
    await notify(klass.teacherId, "class", `${session.active.name} joined ${klass.name}`, undefined, `/teach/classes/${klass.$id}`);
    await audit(session.user.id, "class.join", "class", klass.$id);
  }
  redirect(`/${locale}/profile?class=joined`);
}

export async function redeemVoucher(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("voucher.redeem");
  const code = str(formData, "code", 20).toUpperCase();
  const voucher = await first<Voucher>("vouchers", [Query.equal("code", code)]);
  if (!voucher || voucher.status !== "unused") {
    await audit(session.user.id, "voucher.redeem.failed", "voucher", code);
    redirect(`/${locale}/subscription?voucher=invalid`);
  }
  const now = new Date();
  await update<Voucher>("vouchers", voucher.$id, { status: "redeemed", redeemedBy: session.user.id, redeemedAt: now.toISOString() });
  const current = await first<Subscription>("subscriptions", [Query.equal("userId", session.user.id), Query.equal("status", "active"), Query.orderDesc("$createdAt")]);
  const from = current?.endsAt && new Date(current.endsAt) > now ? new Date(current.endsAt) : now;
  await create<Subscription>("subscriptions", {
    userId: session.user.id,
    plan: voucher.plan,
    status: "active",
    method: "voucher",
    startsAt: now.toISOString(),
    endsAt: new Date(from.getTime() + voucher.days * 86_400_000).toISOString(),
  });
  await audit(session.user.id, "voucher.redeem", "voucher", voucher.$id, { plan: voucher.plan, days: voucher.days });
  redirect(`/${locale}/subscription?voucher=ok`);
}

export async function updateProfile(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const p = session.active;
  const age = str(formData, "age");
  const mode = str(formData, "mode");
  const goal = str(formData, "goal");
  const wilaya = str(formData, "wilaya", 40);
  const support = str(formData, "supportLanguage");
  await update<Profile>("profiles", p.$id, {
    name: str(formData, "name", 80) || p.name,
    ageStage: isAgeStage(age) && (p.managedBy ? true : age !== "little" && age !== "explorer") ? age : p.ageStage,
    mode: isMode(mode) ? mode : p.mode,
    goal: isGoal(goal) ? goal : p.goal,
    profession: str(formData, "profession", 60) || null,
    wilaya: WILAYAS.includes(wilaya) ? wilaya : p.wilaya,
    supportLanguage: support === "fr" ? "fr" : "ar",
    dailyMinutes: Number(formData.get("minutes")) || p.dailyMinutes,
    lowData: formData.get("lowData") === "on",
    consentVoice: formData.get("consentVoice") === "on",
    consentMarketing: formData.get("consentMarketing") === "on",
  });
  await audit(session.user.id, "profile.update", "profile", p.$id);
  redirect(`/${locale}/profile?saved=1`);
}

export async function requestData(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const kind = formData.get("kind") === "delete" ? "delete" : "export";
  const pending = await first<DataRequest>("data_requests", [Query.equal("userId", session.user.id), Query.equal("kind", kind), Query.equal("status", "pending")]);
  if (!pending) await create<DataRequest>("data_requests", { userId: session.user.id, kind, status: "pending", handledBy: null });
  if (kind === "delete") await update<Profile>("profiles", session.profile.$id, { accountState: "pending_deletion" });
  await audit(session.user.id, `dsr.request.${kind}`, "user", session.user.id);
  redirect(`/${locale}/profile?data=${kind}`);
}

export async function applyForRole(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const role = str(formData, "role", 24);
  if (!["parent", "teacher", "tutor", "author"].includes(role)) redirect(`/${locale}/profile?role=invalid`);
  if (session.user.roles.includes(role as never)) redirect(`/${locale}/profile?role=has`);
  if (SELF_SERVICE_ROLES.includes(role as Role)) {
    // Low-risk self-scoped role: granted immediately, still audited.
    const { users } = createAdminClient();
    const target = await users.get({ userId: session.user.id });
    await users.updateLabels({ userId: session.user.id, labels: [...new Set([...target.labels, "learner", role])] });
    await audit(session.user.id, "role.grant.self", "role", role);
    redirect(`/${locale}/${role === "parent" ? "parent" : "profile?role=requested"}`);
  }
  const pending = await first<RoleRequest>("role_requests", [Query.equal("userId", session.user.id), Query.equal("role", role), Query.equal("status", "pending")]);
  if (!pending) {
    await create<RoleRequest>("role_requests", {
      userId: session.user.id,
      userName: session.user.name,
      role,
      evidence: str(formData, "evidence", 2000) || null,
      status: "pending",
      decidedBy: null,
      decisionNote: null,
    });
    await audit(session.user.id, "role.request", "role", role);
  }
  redirect(`/${locale}/profile?role=requested`);
}

export async function switchProfile(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const id = str(formData, "profileId", 36);
  const jar = await cookies();
  if (!id || id === session.profile.$id) {
    jar.delete(ACTIVE_PROFILE_COOKIE);
    redirect(`/${locale}/parent`);
  }
  const child = await get<Profile>("profiles", id);
  if (!child || child.managedBy !== session.user.id || !can(session.user.roles, "children.manage")) redirect(`/${locale}/403`);
  if (child.accountState === "pending_consent") redirect(`/${locale}/parent/children/${child.$id}?consent=needed`);
  jar.set(ACTIVE_PROFILE_COOKIE, child.$id, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" });
  redirect(`/${locale}/dashboard`);
}

export async function markNotificationsRead(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const unread = await list<Notification>("notifications", [Query.equal("userId", session.user.id), Query.isNull("readAt"), Query.limit(100)]);
  const now = new Date().toISOString();
  await Promise.all(unread.map((n) => update<Notification>("notifications", n.$id, { readAt: now })));
  redirect(`/${locale}/notifications`);
}
