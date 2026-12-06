"use server";

import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getSession, requirePermission } from "@/lib/session";
import { canGrant, canReviewContent, isRole, can } from "@/lib/rbac";
import { ID, Query, audit, create, get, list, notify, update } from "@/lib/db";
import { createAdminClient } from "@/lib/appwrite/server";
import { makeCode } from "@/lib/learn/data";
import { isAgeStage } from "@/lib/learn/taxonomy";
import { slugForId } from "@/lib/library";
import type {
  Assignment,
  Certificate,
  ClassRow,
  Consent,
  ContentItem,
  ContentStatus,
  DataRequest,
  Profile,
  Report,
  RoleRequest,
  Submission,
  Ticket,
  Voucher,
} from "@/lib/types";

const loc = (v: FormDataEntryValue | null) =>
  routing.locales.includes(v as (typeof routing.locales)[number]) ? (v as string) : routing.defaultLocale;
const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const POLICY_VERSION = "2026-12";

/* ---------- Help center and safety reports (public / all roles) ---------- */

const TOPICS = ["account", "billing", "content", "technical", "safety", "partnership", "other"] as const;

export async function createTicket(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const back = str(formData, "back", 60) || "/help";
  if (str(formData, "website")) redirect(`/${locale}${back}?sent=1`); // honeypot
  const session = await getSession();
  const email = session?.user.email ?? str(formData, "email", 120);
  const subject = str(formData, "subject", 160);
  const body = str(formData, "body", 5000);
  const topic = TOPICS.find((t) => t === str(formData, "topic")) ?? "other";
  if (!subject || !body || !email.includes("@")) redirect(`/${locale}${back}?error=missing`);
  await create<Ticket>("tickets", {
    userId: session?.user.id ?? null,
    email,
    name: session?.user.name ?? (str(formData, "name", 80) || null),
    topic,
    subject,
    body,
    status: "open",
    priority: topic === "safety" ? "urgent" : "normal",
    assignee: null,
  });
  redirect(`/${locale}${back}?sent=1`);
}

export async function createReport(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const back = str(formData, "back", 120) || "/";
  const session = await getSession();
  const targetType = (["content", "user", "submission", "ai_output"] as const).find((t) => t === str(formData, "targetType")) ?? "content";
  const reason = (["inappropriate", "error", "harassment", "child_safety", "spam", "other"] as const).find((r) => r === str(formData, "reason")) ?? "other";
  await create<Report>("reports", {
    reporterId: session?.user.id ?? null,
    targetType,
    targetId: str(formData, "targetId", 60) || "unknown",
    reason,
    details: str(formData, "details", 2000) || null,
    status: reason === "child_safety" ? "escalated" : "open",
    handledBy: null,
  });
  redirect(`/${locale}${back}${back.includes("?") ? "&" : "?"}reported=1`);
}

/* ---------- Parent / guardian (W03) ---------- */

export async function createChild(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("children.manage");
  const name = str(formData, "name", 40);
  const age = str(formData, "age");
  if (!name || !isAgeStage(age) || (age !== "little" && age !== "explorer" && age !== "teen")) redirect(`/${locale}/parent?error=missing`);
  const consent = formData.get("consent") === "on";
  const child = await create<Profile>("profiles", {
    profileId: "",
    userId: null,
    managedBy: session.user.id,
    name,
    ageStage: age,
    uiLanguage: null,
    supportLanguage: formData.get("supportLanguage") === "fr" ? "fr" : "ar",
    mode: "quick",
    goal: "school",
    profession: null,
    wilaya: null,
    cefrCurrent: "A1",
    cefrGoal: null,
    placementScore: null,
    dailyMinutes: 10,
    xp: 0,
    streakDays: 0,
    lastActiveAt: null,
    tracks: [],
    errorProfile: [],
    accountState: consent ? "active" : "pending_consent",
    consentData: consent,
    consentVoice: false, // default off (errit.md §11.8.1)
    consentMarketing: false,
    lowData: false,
    aiEnabled: formData.get("ai") === "on",
    screenTimeMinutes: Number(formData.get("screenTime")) || 20,
    activeRole: null,
    emailVerified: false,
    avatarFileId: null,
    onboarded: true,
  });
  await update<Profile>("profiles", child.$id, { profileId: child.$id });
  if (consent) {
    await create<Consent>("consents", { subjectId: child.$id, grantedBy: session.user.id, purpose: "learning_progress", granted: true, policyVersion: POLICY_VERSION });
  }
  await audit(session.user.id, "child.create", "profile", child.$id, { consent });
  redirect(`/${locale}/parent/children/${child.$id}`);
}

async function ownedChild(id: string) {
  const session = await requirePermission("children.manage");
  const child = await get<Profile>("profiles", id);
  if (!child || child.managedBy !== session.user.id) redirect("/403");
  return { session, child };
}

export async function updateChild(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const { session, child } = await ownedChild(str(formData, "id", 36));
  const consent = formData.get("consent") === "on";
  const voice = formData.get("voice") === "on";
  const ai = formData.get("ai") === "on";
  await update<Profile>("profiles", child.$id, {
    name: str(formData, "name", 40) || child.name,
    screenTimeMinutes: Math.max(5, Math.min(120, Number(formData.get("screenTime")) || child.screenTimeMinutes || 20)),
    consentData: consent,
    consentVoice: voice,
    aiEnabled: ai,
    accountState: consent ? "active" : "pending_consent",
  });
  for (const [purpose, granted, before] of [
    ["learning_progress", consent, child.consentData],
    ["voice_storage", voice, child.consentVoice],
    ["ai_tutor", ai, child.aiEnabled],
  ] as const) {
    if (granted !== before) await create<Consent>("consents", { subjectId: child.$id, grantedBy: session.user.id, purpose, granted, policyVersion: POLICY_VERSION });
  }
  await audit(session.user.id, "child.update", "profile", child.$id);
  redirect(`/${locale}/parent/children/${child.$id}?saved=1`);
}

/* ---------- Teacher / tutor (W02) ---------- */

async function ownedClass(id: string) {
  const session = await requirePermission("class.manage");
  const klass = await get<ClassRow>("classes", id);
  if (!klass || klass.teacherId !== session.user.id) redirect("/403");
  return { session, klass };
}

export async function createClass(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("class.manage");
  const name = str(formData, "name", 80);
  if (!name) redirect(`/${locale}/teach?error=missing`);
  const level = (["A1", "A2", "B1", "B2"] as const).find((l) => l === str(formData, "level")) ?? null;
  const klass = await create<ClassRow>("classes", {
    name,
    teacherId: session.user.id,
    orgId: null,
    level,
    joinCode: makeCode("C").replace(/-/g, "").slice(0, 8),
    learnerIds: [],
    archived: false,
  });
  await audit(session.user.id, "class.create", "class", klass.$id);
  redirect(`/${locale}/teach/classes/${klass.$id}`);
}

export async function archiveClass(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const { session, klass } = await ownedClass(str(formData, "id", 36));
  await update<ClassRow>("classes", klass.$id, { archived: !klass.archived });
  await audit(session.user.id, klass.archived ? "class.restore" : "class.archive", "class", klass.$id);
  redirect(`/${locale}/teach`);
}

export async function removeLearner(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const { session, klass } = await ownedClass(str(formData, "id", 36));
  const learner = str(formData, "learner", 36);
  await update<ClassRow>("classes", klass.$id, { learnerIds: klass.learnerIds.filter((l) => l !== learner) });
  await audit(session.user.id, "class.remove_learner", "class", klass.$id, { learner });
  redirect(`/${locale}/teach/classes/${klass.$id}`);
}

export async function createAssignment(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const { session, klass } = await ownedClass(str(formData, "classId", 36));
  const lessonId = str(formData, "lessonId", 40);
  if (!slugForId(lessonId)) redirect(`/${locale}/teach/classes/${klass.$id}?error=lesson`);
  const due = str(formData, "dueAt", 30);
  const assignment = await create<Assignment>("assignments", {
    classId: klass.$id,
    teacherId: session.user.id,
    lessonId,
    title: str(formData, "title", 140) || lessonId,
    instructions: str(formData, "instructions", 2000) || null,
    dueAt: due ? new Date(due).toISOString() : null,
  });
  const learners = await Promise.all(klass.learnerIds.map((id) => get<Profile>("profiles", id)));
  for (const l of learners) {
    const target = l?.managedBy ?? l?.userId;
    if (target) await notify(target, "assignment", `New assignment: ${assignment.title}`, klass.name, `/lessons/${slugForId(lessonId)}`);
  }
  await audit(session.user.id, "assignment.create", "assignment", assignment.$id);
  redirect(`/${locale}/teach/classes/${klass.$id}?assigned=1`);
}

export async function reviewSubmission(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("submission.review");
  const sub = await get<Submission>("submissions", str(formData, "id", 36));
  if (!sub) redirect(`/${locale}/teach/submissions`);
  // ABAC: only the teacher of the submission's class may grade it.
  const klass = sub.classId ? await get<ClassRow>("classes", sub.classId) : null;
  if (!klass || klass.teacherId !== session.user.id) redirect(`/${locale}/403`);
  const grade = Math.max(0, Math.min(100, Number(formData.get("grade")) || 0));
  await update<Submission>("submissions", sub.$id, {
    grade,
    feedback: str(formData, "feedback", 3000) || null,
    status: "reviewed",
    reviewedBy: session.user.id,
    reviewedAt: new Date().toISOString(),
  });
  const learner = await get<Profile>("profiles", sub.profileId);
  const target = learner?.managedBy ?? learner?.userId;
  if (target) await notify(target, "feedback", `Your teacher reviewed your work (${grade}/100)`, sub.lessonId, "/feedback");
  await audit(session.user.id, "submission.review", "submission", sub.$id, { grade });
  redirect(`/${locale}/teach/submissions?reviewed=1`);
}

/* ---------- Content Studio (W06) ---------- */

const CHECKLIST = ["english", "level", "objective", "context", "audio", "support", "answers", "rights"];

export async function saveContent(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("content.draft");
  const id = str(formData, "id", 36);
  const cefr = (["A1", "A2", "B1", "B2", "C1", "C2"] as const).find((c) => c === str(formData, "cefr")) ?? "A1";
  const data = {
    title: str(formData, "title", 160),
    cefr,
    track: str(formData, "track", 40) || null,
    ageStages: formData.getAll("ageStages").map(String).filter(isAgeStage),
    skills: formData.getAll("skills").map(String).slice(0, 6),
    localContext: str(formData, "localContext", 120) || null,
    objectives: str(formData, "objectives", 1200).split("\n").map((s) => s.trim().slice(0, 200)).filter(Boolean).slice(0, 6),
    body: str(formData, "body", 60000) || null,
    checklist: formData.getAll("checklist").map(String).filter((c) => CHECKLIST.includes(c)),
  };
  if (!data.title) redirect(`/${locale}/studio/${id || "new"}?error=missing`);
  if (id) {
    const item = await get<ContentItem>("content_items", id);
    if (!item || item.authorId !== session.user.id || !["draft", "changes_requested"].includes(item.status)) redirect(`/${locale}/403`);
    await update<ContentItem>("content_items", id, { ...data, version: item.version + 1 });
    await audit(session.user.id, "content.edit", "content", id);
    redirect(`/${locale}/studio/${id}?saved=1`);
  }
  const slug = `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "lesson"}-${ID.unique().slice(-5)}`;
  const item = await create<ContentItem>("content_items", {
    ...data,
    slug,
    status: "draft",
    authorId: session.user.id,
    reviewerId: null,
    reviewNotes: null,
    version: 1,
    publishedAt: null,
  });
  await audit(session.user.id, "content.draft", "content", item.$id);
  redirect(`/${locale}/studio/${item.$id}?saved=1`);
}

const transitions: Record<string, { from: ContentStatus[]; to: ContentStatus; review: boolean }> = {
  submit: { from: ["draft", "changes_requested"], to: "in_review", review: false },
  request_changes: { from: ["in_review", "approved"], to: "changes_requested", review: true },
  approve: { from: ["in_review"], to: "approved", review: true },
  publish: { from: ["approved"], to: "published", review: true },
  retire: { from: ["published"], to: "retired", review: true },
};

export async function moveContent(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("content.draft", "content.review");
  const item = await get<ContentItem>("content_items", str(formData, "id", 36));
  const step = transitions[str(formData, "action", 20)];
  if (!item || !step || !step.from.includes(item.status)) redirect(`/${locale}/studio`);
  const roles = session.user.roles;
  if (step.review) {
    // §8.4 separation of duties: authors never approve their own lessons.
    const allowed =
      str(formData, "action") === "retire" ? can(roles, "content.retire") && item.authorId !== session.user.id : canReviewContent(session.user.id, roles, item.authorId);
    if (!allowed || (step.to === "published" && !can(roles, "content.publish") && !can(roles, "content.review"))) redirect(`/${locale}/studio/${item.$id}?error=sod`);
  } else if (item.authorId !== session.user.id) redirect(`/${locale}/403`);
  if (step.to === "approved" && item.checklist.length < CHECKLIST.length) redirect(`/${locale}/studio/${item.$id}?error=checklist`);

  const notes = str(formData, "notes", 3000);
  await update<ContentItem>("content_items", item.$id, {
    status: step.to,
    reviewerId: step.review ? session.user.id : item.reviewerId,
    reviewNotes: notes || item.reviewNotes,
    publishedAt: step.to === "published" ? new Date().toISOString() : item.publishedAt,
  });
  if (step.review) await notify(item.authorId, "content", `“${item.title}” → ${step.to.replace("_", " ")}`, notes || undefined, `/studio/${item.$id}`);
  await audit(session.user.id, `content.${str(formData, "action")}`, "content", item.$id, { from: item.status, to: step.to });
  redirect(`/${locale}/studio/${item.$id}`);
}

/* ---------- Administration ---------- */

export async function setUserRole(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("role.grant.global");
  const userId = str(formData, "userId", 36);
  const role = str(formData, "role", 24);
  const grant = formData.get("grant") === "1";
  if (!isRole(role) || !canGrant(session.user.roles, role) || userId === session.user.id) redirect(`/${locale}/admin/users?error=forbidden`);
  const { users } = createAdminClient();
  const target = await users.get({ userId });
  const labels = new Set(target.labels);
  if (grant) labels.add(role);
  else labels.delete(role);
  if (!labels.size) labels.add("learner");
  await users.updateLabels({ userId, labels: [...labels] });
  await audit(session.user.id, grant ? "role.grant" : "role.revoke", "user", userId, { role, reason: str(formData, "reason", 300) || null });
  await notify(userId, "role", grant ? `Role granted: ${role}` : `Role removed: ${role}`);
  redirect(`/${locale}/admin/users?q=${encodeURIComponent(str(formData, "q", 80))}&updated=1`);
}

export async function setUserStatus(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("role.grant.global");
  const userId = str(formData, "userId", 36);
  const enable = formData.get("enable") === "1";
  if (userId === session.user.id) redirect(`/${locale}/admin/users?error=forbidden`);
  const { users } = createAdminClient();
  await users.updateStatus({ userId, status: enable });
  await safeProfileState(userId, enable ? "active" : "suspended");
  await audit(session.user.id, enable ? "user.restore" : "user.suspend", "user", userId, { reason: str(formData, "reason", 300) || null });
  redirect(`/${locale}/admin/users?q=${encodeURIComponent(str(formData, "q", 80))}&updated=1`);
}

async function safeProfileState(userId: string, accountState: Profile["accountState"]) {
  const p = await get<Profile>("profiles", userId);
  if (p) await update<Profile>("profiles", userId, { accountState });
}

export async function decideRoleRequest(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("role.grant.global");
  const req = await get<RoleRequest>("role_requests", str(formData, "id", 36));
  if (!req || req.status !== "pending" || !isRole(req.role) || !canGrant(session.user.roles, req.role)) redirect(`/${locale}/admin/requests`);
  const approve = formData.get("decision") === "approve";
  if (approve) {
    const { users } = createAdminClient();
    const target = await users.get({ userId: req.userId });
    await users.updateLabels({ userId: req.userId, labels: [...new Set([...target.labels, req.role])] });
  }
  await update<RoleRequest>("role_requests", req.$id, { status: approve ? "approved" : "rejected", decidedBy: session.user.id, decisionNote: str(formData, "note", 1000) || null });
  await notify(req.userId, "role", approve ? `Your ${req.role} application was approved` : `Your ${req.role} application was not approved`, str(formData, "note", 300) || undefined, "/profile");
  await audit(session.user.id, approve ? "role.request.approve" : "role.request.reject", "role_request", req.$id, { role: req.role, user: req.userId });
  redirect(`/${locale}/admin/requests`);
}

export async function updateTicket(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("support.ticket.handle");
  const status = (["open", "pending", "resolved"] as const).find((s) => s === str(formData, "status")) ?? "pending";
  const id = str(formData, "id", 36);
  await update<Ticket>("tickets", id, { status, assignee: session.user.id });
  await audit(session.user.id, "ticket.update", "ticket", id, { status });
  redirect(`/${locale}/admin/support`);
}

export async function updateReport(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("report.triage");
  const status = (["actioned", "dismissed", "escalated"] as const).find((s) => s === str(formData, "status")) ?? "escalated";
  const id = str(formData, "id", 36);
  await update<Report>("reports", id, { status, handledBy: session.user.id });
  await audit(session.user.id, "report.triage", "report", id, { status });
  redirect(`/${locale}/admin/support`);
}

export async function issueCertificate(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("cert.issue");
  const profile = await get<Profile>("profiles", str(formData, "profileId", 36));
  const level = (["A1", "A2", "B1", "B2", "C1", "C2"] as const).find((l) => l === str(formData, "level"));
  if (!profile || !level) redirect(`/${locale}/admin/certificates?error=missing`);
  const cert = await create<Certificate>("certificates", {
    profileId: profile.$id,
    holderName: profile.name,
    type: "verified_level",
    level,
    pathId: null,
    code: makeCode(),
    status: "valid",
    proctored: formData.get("proctored") === "on",
    issuedBy: session.user.id,
    revokedReason: null,
  });
  const target = profile.managedBy ?? profile.userId;
  if (target) await notify(target, "certificate", `Verified ${level} certificate issued`, cert.code, "/certificates");
  await audit(session.user.id, "cert.issue", "certificate", cert.$id, { level, profile: profile.$id });
  redirect(`/${locale}/admin/certificates?issued=${cert.code}`);
}

export async function revokeCertificate(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("cert.revoke");
  const reason = str(formData, "reason", 500);
  const id = str(formData, "id", 36);
  if (!reason) redirect(`/${locale}/admin/certificates?error=reason`);
  await update<Certificate>("certificates", id, { status: "revoked", revokedReason: reason });
  await audit(session.user.id, "cert.revoke", "certificate", id, { reason });
  redirect(`/${locale}/admin/certificates`);
}

export async function generateVouchers(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("voucher.generate");
  const plan = (["plus", "pro", "family"] as const).find((p) => p === str(formData, "plan")) ?? "plus";
  const days = Math.max(7, Math.min(366, Number(formData.get("days")) || 30));
  const quantity = Math.max(1, Math.min(50, Number(formData.get("quantity")) || 10));
  const batch = str(formData, "batch", 40) || `B-${new Date().toISOString().slice(0, 10)}`;
  for (let i = 0; i < quantity; i += 1) {
    await create<Voucher>("vouchers", { code: makeCode("V"), plan, days, status: "unused", batch, redeemedBy: null, redeemedAt: null });
  }
  await audit(session.user.id, "voucher.generate", "voucher_batch", batch, { plan, days, quantity });
  redirect(`/${locale}/admin/vouchers?batch=${encodeURIComponent(batch)}`);
}

export async function voidVoucher(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("voucher.generate");
  const id = str(formData, "id", 36);
  const v = await get<Voucher>("vouchers", id);
  if (v?.status === "unused") {
    await update<Voucher>("vouchers", id, { status: "void" });
    await audit(session.user.id, "voucher.void", "voucher", id);
  }
  redirect(`/${locale}/admin/vouchers`);
}

export async function handleDataRequest(formData: FormData) {
  const locale = loc(formData.get("locale"));
  const session = await requirePermission("dsr.handle");
  const req = await get<DataRequest>("data_requests", str(formData, "id", 36));
  if (!req || req.status !== "pending") redirect(`/${locale}/admin/privacy`);
  const complete = formData.get("decision") === "complete";
  if (complete && req.kind === "delete") {
    const { users } = createAdminClient();
    const children = await list<Profile>("profiles", [Query.equal("managedBy", req.userId), Query.limit(20)]);
    for (const c of children) await update<Profile>("profiles", c.$id, { name: "Deleted", accountState: "pending_deletion" });
    await update<Profile>("profiles", req.userId, { name: "Deleted user", profession: null, wilaya: null, accountState: "pending_deletion" }).catch(() => null);
    await users.updateStatus({ userId: req.userId, status: false });
  }
  await update<DataRequest>("data_requests", req.$id, { status: complete ? "completed" : "rejected", handledBy: session.user.id });
  await notify(req.userId, "privacy", `Your data ${req.kind} request was ${complete ? "completed" : "declined"}`);
  await audit(session.user.id, `dsr.${req.kind}.${complete ? "complete" : "reject"}`, "user", req.userId);
  redirect(`/${locale}/admin/privacy`);
}

