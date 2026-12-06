"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";
import { getSession, requirePermission, requireSession } from "@/lib/session";
import { Query, audit, create, first, get, notify, remove, update } from "@/lib/db";
import { lessonById } from "@/lib/library";
import type { ActivityEvent, ClassRow, FeedbackMessage, Material, MaterialKind, Note, Profile, Submission } from "@/lib/types";

const loc = (v: FormDataEntryValue | null) =>
  routing.locales.includes(v as (typeof routing.locales)[number]) ? (v as string) : routing.defaultLocale;
const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
// Internal return path only — never an absolute or protocol-relative URL.
const backTo = (f: FormData, fallback: string) => {
  const b = str(f, "back", 200);
  return b.startsWith("/") && !b.startsWith("//") ? b : fallback;
};

/* ---------- Smart planner ---------- */

const TASK_ID = /^\d{4}-\d{2}-\d{2}:[a-z-]{2,20}:[\w.:-]{0,60}$/;

// Plan task completion is stored as a typed activity event (type "plan",
// refKey = task id) — date-prefixed ids make week queries a range scan.
export async function togglePlanTask(taskId: string, done: boolean) {
  const session = await getSession();
  if (!session || !TASK_ID.test(taskId)) return { ok: false };
  const profileId = session.active.$id;
  const existing = await first<ActivityEvent>("activity_events", [
    Query.equal("profileId", profileId),
    Query.equal("type", "plan"),
    Query.equal("refKey", taskId),
  ]);
  if (done && !existing) {
    await create<ActivityEvent>("activity_events", { profileId, type: "plan", refKey: taskId, dayKey: new Date().toISOString().slice(0, 10), hits: 1 });
  } else if (!done && existing) {
    await remove("activity_events", existing.$id);
  }
  return { ok: true };
}

/* ---------- Notes ---------- */

async function ownNote(id: string, profileId: string) {
  const note = id ? await get<Note>("notes", id) : null;
  return note && note.profileId === profileId ? note : null;
}

export async function saveNote(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const back = backTo(formData, "/notes");
  const title = str(formData, "title", 120);
  const body = str(formData, "body", 5000);
  const lessonId = str(formData, "lessonId", 40);
  if (!title && !body) redirect(`/${locale}${back}`);
  const data = {
    title: title || body.split("\n")[0].slice(0, 80),
    body: body || null,
    lessonId: lessonId && lessonById(lessonId) ? lessonId : null,
  };
  const existing = await ownNote(str(formData, "id", 36), session.active.$id);
  if (existing) await update<Note>("notes", existing.$id, data);
  else await create<Note>("notes", { profileId: session.active.$id, pinned: false, ...data });
  revalidatePath("/[locale]/notes", "page");
  redirect(`/${locale}${back}${back.includes("?") ? "&" : "?"}saved=1`);
}

// Quick capture from the lesson reader — returns instead of redirecting.
export async function quickNote(lessonId: string, body: string) {
  const session = await getSession();
  const text = body.trim().slice(0, 5000);
  if (!session || !text) return { ok: false };
  const lesson = lessonById(lessonId);
  await create<Note>("notes", {
    profileId: session.active.$id,
    lessonId: lesson ? lesson.id : null,
    title: (lesson ? `${lesson.id} · ` : "") + text.split("\n")[0].slice(0, 80),
    body: text,
    pinned: false,
  });
  return { ok: true };
}

export async function deleteNote(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const note = await ownNote(str(formData, "id", 36), session.active.$id);
  if (note) await remove("notes", note.$id);
  redirect(`/${locale}${backTo(formData, "/notes")}`);
}

export async function togglePinNote(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const note = await ownNote(str(formData, "id", 36), session.active.$id);
  if (note) await update<Note>("notes", note.$id, { pinned: !note.pinned });
  redirect(`/${locale}${backTo(formData, "/notes")}`);
}

/* ---------- Teacher <-> learner feedback ---------- */

async function teacherClassFor(teacherId: string, learnerId: string) {
  return first<ClassRow>("classes", [Query.equal("teacherId", teacherId), Query.contains("learnerIds", learnerId)]);
}

export async function sendFeedback(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requireSession();
  const learnerId = str(formData, "learnerId", 36);
  const teacherId = str(formData, "teacherId", 36);
  const submissionId = str(formData, "submissionId", 36) || null;
  const body = str(formData, "body", 4000);
  const fromTeacher = session.user.id === teacherId;
  const back = backTo(formData, fromTeacher ? `/teach/feedback?learner=${learnerId}` : "/feedback");
  if (!body) redirect(`/${locale}${back}`);

  const [learner, klass] = await Promise.all([get<Profile>("profiles", learnerId), teacherClassFor(teacherId, learnerId)]);
  // ABAC: the teacher must teach the learner; a learner-side author must own
  // (or, for a child profile, manage) the learner profile.
  const learnerSide = learner && (learner.userId === session.user.id || learner.managedBy === session.user.id);
  if (!learner || !klass || (!fromTeacher && !learnerSide)) redirect(`/${locale}/403`);
  if (submissionId) {
    const sub = await get<Submission>("submissions", submissionId);
    if (!sub || sub.profileId !== learnerId) redirect(`/${locale}/403`);
  }

  await create<FeedbackMessage>("feedback_messages", {
    learnerId,
    teacherId,
    submissionId,
    authorId: session.user.id,
    fromTeacher,
    body,
    readAt: null,
  });

  if (fromTeacher) {
    const target = learner.userId ?? learner.managedBy;
    if (target) await notify(target, "feedback", "New feedback from your teacher", body.slice(0, 140), "/feedback");
  } else {
    await notify(teacherId, "feedback", `${learner.name} sent you a message`, body.slice(0, 140), `/teach/feedback?learner=${learnerId}`);
  }
  await audit(session.user.id, "feedback.send", "profile", learnerId, { submissionId, fromTeacher });
  redirect(`/${locale}${back}${back.includes("?") ? "&" : "?"}sent=1#thread`);
}

/* ---------- Class materials ---------- */

const KINDS: MaterialKind[] = ["video", "pdf", "slides", "link"];

export async function addMaterial(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("class.manage");
  const klass = await get<ClassRow>("classes", str(formData, "classId", 36));
  if (!klass || klass.teacherId !== session.user.id) redirect(`/${locale}/403`);
  const url = str(formData, "url", 500);
  const kind = KINDS.find((k) => k === str(formData, "kind")) ?? "link";
  const title = str(formData, "title", 140);
  if (!/^https?:\/\/[^\s]+$/i.test(url) || !title) redirect(`/${locale}/teach/classes/${klass.$id}?material=invalid`);
  const lessonId = str(formData, "lessonId", 40);
  const material = await create<Material>("materials", {
    classId: klass.$id,
    teacherId: session.user.id,
    title,
    kind,
    url,
    lessonId: lessonId && lessonById(lessonId) ? lessonId : null,
    note: str(formData, "note", 1000) || null,
  });
  const learners = await Promise.all(klass.learnerIds.map((id) => get<Profile>("profiles", id)));
  for (const l of learners) {
    const target = l?.userId ?? l?.managedBy;
    if (target) await notify(target, "material", `New ${kind} in ${klass.name}`, title, `/materials/${material.$id}`);
  }
  await audit(session.user.id, "material.add", "material", material.$id);
  redirect(`/${locale}/teach/classes/${klass.$id}?material=1`);
}

export async function removeMaterial(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("class.manage");
  const material = await get<Material>("materials", str(formData, "id", 36));
  if (!material || material.teacherId !== session.user.id) redirect(`/${locale}/403`);
  await remove("materials", material.$id);
  redirect(`/${locale}/teach/classes/${material.classId}`);
}
