#!/usr/bin/env node
// Fills the Appwrite backend with demo data: four sign-in accounts (learner,
// parent, teacher, admin — all password Demo1234!) plus realistic rows in every
// table the dashboards read. Safe to re-run: users are matched by email and
// rows are upserted under stable demo rowIds.
//
//   npm run appwrite:seed

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { Client, TablesDB, Users, ID, Query, AppwriteException } from "node-appwrite";

function loadEnv() {
  const env = {};
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    for (const raw of readFileSync(path, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const eq = line.indexOf("=");
      env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, "$2");
    }
  }
  return { ...env, ...process.env };
}

const env = loadEnv();
const endpoint = env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const projectId = env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const databaseId = env.APPWRITE_DATABASE_ID || "ile_main";
if (!endpoint || !projectId || !env.APPWRITE_API_KEY) {
  console.error("Set NEXT_PUBLIC_APPWRITE_ENDPOINT, NEXT_PUBLIC_APPWRITE_PROJECT_ID and APPWRITE_API_KEY in .env.local");
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(env.APPWRITE_API_KEY);
const db = new TablesDB(client);
const usersApi = new Users(client);

const PASSWORD = "Demo1234!";
const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();
const daysAhead = (n) => new Date(Date.now() + n * 864e5).toISOString();

const DEMO_USERS = [
  { key: "learner", email: "learner@demo.eritt.co.uk", name: "Amine (demo learner)", role: "learner" },
  { key: "parent", email: "parent@demo.eritt.co.uk", name: "Karima (demo parent)", role: "parent" },
  { key: "teacher", email: "teacher@demo.eritt.co.uk", name: "Nadia (demo teacher)", role: "teacher" },
  { key: "admin", email: "admin@demo.eritt.co.uk", name: "Sofiane (demo admin)", role: "admin" },
];

async function ensureUser({ email, name, role }) {
  const found = await usersApi.list([Query.equal("email", [email]), Query.limit(1)]);
  let user = found.users[0];
  if (!user) {
    user = await usersApi.create(ID.unique(), email, undefined, PASSWORD, name);
    console.log(`  created user ${email}`);
  } else {
    if (user.name !== name) await usersApi.updateName(user.$id, name);
    console.log(`  found user   ${email}`);
  }
  if (!user.labels.includes(role)) {
    await usersApi.updateLabels(user.$id, [...new Set([...user.labels, role])]);
  }
  return user;
}

async function seed(table, rowId, data) {
  try {
    await db.upsertRow(databaseId, table, rowId, data);
    console.log(`  ${table}/${rowId}`);
  } catch (e) {
    if (e instanceof AppwriteException) {
      console.log(`  SKIP ${table}/${rowId}: ${e.message}`);
    } else {
      throw e;
    }
  }
}

const main = async () => {
  console.log("Demo users (password for all: " + PASSWORD + ")");
  const u = {};
  for (const du of DEMO_USERS) u[du.key] = await ensureUser(du);

  const learner = u.learner.$id;
  const parent = u.parent.$id;
  const teacher = u.teacher.$id;
  const admin = u.admin.$id;

  console.log("\nProfiles");
  const baseProfile = {
    uiLanguage: "ar",
    supportLanguage: "ar",
    accountState: "active",
    consentData: true,
    consentVoice: false,
    consentMarketing: false,
    lowData: false,
    aiEnabled: true,
    onboarded: true,
    tracks: [],
    errorProfile: [],
    lastActiveAt: daysAgo(0),
  };
  await seed("profiles", learner, {
    ...baseProfile,
    profileId: learner,
    userId: learner,
    managedBy: null,
    name: "أمين",
    ageStage: "adult",
    mode: "steady",
    goal: "general",
    wilaya: "Alger",
    cefrCurrent: "A1",
    cefrGoal: "B1",
    placementScore: 6,
    dailyMinutes: 20,
    xp: 240,
    streakDays: 5,
    screenTimeMinutes: null,
    activeRole: "learner",
    profession: null,
  });
  await seed("profiles", parent, {
    ...baseProfile,
    profileId: parent,
    userId: parent,
    managedBy: null,
    name: "كريمة",
    ageStage: "adult",
    mode: null,
    goal: null,
    profession: null,
    wilaya: "Alger",
    cefrCurrent: null,
    cefrGoal: null,
    placementScore: null,
    dailyMinutes: null,
    xp: 0,
    streakDays: 0,
    screenTimeMinutes: null,
    activeRole: "parent",
  });
  await seed("profiles", teacher, {
    ...baseProfile,
    profileId: teacher,
    userId: teacher,
    managedBy: null,
    name: "نادية",
    ageStage: "adult",
    mode: "guided",
    goal: "job",
    profession: "English teacher",
    wilaya: "Oran",
    cefrCurrent: "B2",
    cefrGoal: "C1",
    placementScore: null,
    dailyMinutes: null,
    xp: 0,
    streakDays: 0,
    screenTimeMinutes: null,
    activeRole: "teacher",
  });
  await seed("profiles", admin, {
    ...baseProfile,
    profileId: admin,
    userId: admin,
    managedBy: null,
    name: "سفيان",
    ageStage: "adult",
    mode: null,
    goal: null,
    profession: null,
    wilaya: "Alger",
    cefrCurrent: null,
    cefrGoal: null,
    placementScore: null,
    dailyMinutes: null,
    xp: 0,
    streakDays: 0,
    screenTimeMinutes: null,
    activeRole: "admin",
  });
  // Parent-managed child profile (no user account of its own).
  await seed("profiles", "demo-child-yacine", {
    ...baseProfile,
    profileId: "demo-child-yacine",
    userId: null,
    managedBy: parent,
    name: "ياسين",
    ageStage: "little",
    mode: "guided",
    goal: "school",
    profession: null,
    wilaya: "Alger",
    cefrCurrent: "A1",
    cefrGoal: "A2",
    placementScore: 4,
    dailyMinutes: 15,
    xp: 95,
    streakDays: 3,
    screenTimeMinutes: 45,
    activeRole: null,
    consentVoice: false,
  });

  console.log("\nLearning data");
  await seed("lesson_progress", "demo-lp-l01", {
    profileId: learner, lessonId: "L01", status: "completed", step: 8, attempts: 1,
    score: 0.92, timeSec: 780, weakItems: [], completedAt: daysAgo(6), nextReview: daysAgo(-2),
  });
  await seed("lesson_progress", "demo-lp-l02", {
    profileId: learner, lessonId: "L02", status: "completed", step: 8, attempts: 2,
    score: 0.85, timeSec: 900, weakItems: ["listening"], completedAt: daysAgo(3), nextReview: daysAgo(1),
  });
  await seed("lesson_progress", "demo-lp-l05", {
    profileId: learner, lessonId: "L05", status: "started", step: 3, attempts: 1,
    score: null, timeSec: 300, weakItems: [], completedAt: null, nextReview: null,
  });
  await seed("lesson_progress", "demo-lp-child-l03", {
    profileId: "demo-child-yacine", lessonId: "L03", status: "completed", step: 8, attempts: 1,
    score: 0.88, timeSec: 640, weakItems: [], completedAt: daysAgo(2), nextReview: daysAgo(-1),
  });
  // A week of activity so the dashboard charts and awards have real data.
  const weekRows = [
    ["demo-lp-l03", "L03", "completed", 8, 0.9, 720, 1, 3],
    ["demo-lp-l04", "L04", "completed", 8, 0.78, 660, 0, 2],
    ["demo-lp-l06", "L06", "started", 4, null, 420, null, null],
    ["demo-lp-l07", "L07", "completed", 8, 0.95, 840, 4, -3],
    ["demo-lp-l08", "L08", "completed", 8, 0.83, 700, 5, 0],
  ];
  for (const [rowId, lessonId, status, step, score, timeSec, doneDaysAgo, reviewInDays] of weekRows) {
    await seed("lesson_progress", rowId, {
      profileId: learner, lessonId, status, step, attempts: 1,
      score, timeSec, weakItems: [],
      completedAt: doneDaysAgo === null ? null : daysAgo(doneDaysAgo),
      nextReview: reviewInDays === null ? null : daysAgo(reviewInDays),
    });
  }
  const reviewRows = [
    ["demo-ri-1", "L01", "hello", "مرحباً", daysAgo(-1), 3, 1],
    ["demo-ri-2", "L01", "my name is", "اسمي", daysAgo(0), 3, 1],
    ["demo-ri-3", "L02", "how much", "بكم", daysAgo(0), 3, 1],
    ["demo-ri-4", "L02", "dinar", "دينار", daysAgo(2), 3, 1],
    // mastered pool (intervalDays >= 21) for the accomplishments panel
    ["demo-ri-5", "L01", "good morning", "صباح الخير", daysAgo(20), 28, 4],
    ["demo-ri-6", "L01", "goodbye", "مع السلامة", daysAgo(21), 30, 5],
    ["demo-ri-7", "L01", "please", "من فضلك", daysAgo(22), 25, 4],
    ["demo-ri-8", "L03", "family", "عائلة", daysAgo(19), 26, 4],
    ["demo-ri-9", "L03", "brother", "أخ", daysAgo(23), 32, 5],
    ["demo-ri-10", "L03", "sister", "أخت", daysAgo(24), 28, 4],
    ["demo-ri-11", "L04", "bread", "خبز", daysAgo(21), 24, 4],
    ["demo-ri-12", "L04", "milk", "حليب", daysAgo(25), 35, 6],
    ["demo-ri-13", "L07", "ticket", "تذكرة", daysAgo(20), 22, 4],
    ["demo-ri-14", "L07", "hotel", "فندق", daysAgo(26), 30, 5],
    ["demo-ri-15", "L07", "passport", "جواز سفر", daysAgo(28), 40, 6],
  ];
  for (const [rowId, lessonId, front, back, dueAt, intervalDays, reps] of reviewRows) {
    await seed("review_items", rowId, {
      profileId: learner, itemKey: `${lessonId}:${front}`, lessonId, front, back,
      ease: 2.5, intervalDays, reps, lapses: 0, dueAt,
    });
  }
  await seed("placements", "demo-placement-learner", {
    profileId: learner, score: 6, total: 10, level: "A1", answers: null,
  });

  console.log("\nTeacher workspace");
  await seed("organizations", "demo-org-lycee", {
    name: "ثانوية الأمثال — Démo", type: "school", wilaya: "Oran",
    licenses: 30, adminIds: [admin], contractEnd: daysAhead(300), status: "verified",
  });
  await seed("classes", "demo-class-a1", {
    name: "A1 — Beginner group", teacherId: teacher, orgId: "demo-org-lycee",
    level: "A1", joinCode: "DEMO24", learnerIds: [learner, "demo-child-yacine"], archived: false,
  });
  await seed("assignments", "demo-assignment-l02", {
    classId: "demo-class-a1", teacherId: teacher, lessonId: "L02",
    title: "Numbers and prices — exit check", instructions: "Finish the lesson and send the exit check.",
    dueAt: daysAhead(4),
  });
  await seed("submissions", "demo-submission-l02", {
    assignmentId: "demo-assignment-l02", classId: "demo-class-a1", profileId: learner,
    lessonId: "L02", kind: "exit", body: "1. fifteen 2. receipt 3. change 4. hundred", aiScore: 85,
    grade: null, feedback: null, status: "submitted", reviewedBy: null, reviewedAt: null,
  });

  // Materials, notes and teacher <-> learner feedback (planner/reader demo).
  const SITE = "https://eritt.laufderhar.workers.dev";
  await seed("assignments", "demo-assignment-l35", {
    classId: "demo-class-a1", teacherId: teacher, lessonId: "L35",
    title: "Weather report — 3 cities", instructions: "Write a weather report for three wilayas and send it from step 6.",
    dueAt: daysAhead(2),
  });
  await seed("materials", "demo-material-video", {
    classId: "demo-class-a1", teacherId: teacher, title: "Listening warm-up video", kind: "video",
    url: "https://www.w3schools.com/html/mov_bbb.mp4", lessonId: "L02",
    note: "Watch at 0.75x speed first, then at normal speed. Note three words you hear.",
  });
  await seed("materials", "demo-material-handout-l02", {
    classId: "demo-class-a1", teacherId: teacher, title: "Numbers and prices — printable handout", kind: "pdf",
    url: `${SITE}/en/lessons/l02-numbers-prices-and-dinars/handout`, lessonId: "L02", note: "Print page 1 and bring it to class.",
  });
  await seed("materials", "demo-material-handout-l35", {
    classId: "demo-class-a1", teacherId: teacher, title: "Weather and seasons — handout", kind: "pdf",
    url: `${SITE}/en/lessons/l35-weather-and-seasons-in-algeria/handout`, lessonId: "L35", note: null,
  });
  await seed("materials", "demo-material-link", {
    classId: "demo-class-a1", teacherId: teacher, title: "British Council — free listening practice", kind: "link",
    url: "https://learnenglish.britishcouncil.org", lessonId: null, note: "Try one A1 listening activity this week.",
  });
  await seed("feedback_messages", "demo-feedback-1", {
    learnerId: learner, teacherId: teacher, submissionId: null, authorId: teacher, fromTeacher: true,
    body: "Welcome to the A1 group, Amine! Your pronunciation of numbers is already good. This week, focus on 13 vs 30.",
    readAt: null,
  });
  await seed("feedback_messages", "demo-feedback-2", {
    learnerId: learner, teacherId: teacher, submissionId: null, authorId: learner, fromTeacher: false,
    body: "Thank you! Is there a video to practise the difference?", readAt: daysAgo(0),
  });
  await seed("feedback_messages", "demo-feedback-3", {
    learnerId: learner, teacherId: teacher, submissionId: "demo-submission-l02", authorId: teacher, fromTeacher: true,
    body: "Nice work on the exit check. Number 3 is right — 'change' is the money you get back.", readAt: null,
  });
  await seed("notes", "demo-note-1", {
    profileId: learner, lessonId: "L02", title: "13 vs 30", body: "thir-TEEN (stress at the end) / THIR-ty (stress at the start)", pinned: true,
  });
  await seed("notes", "demo-note-2", {
    profileId: learner, lessonId: null, title: "Words to review", body: "receipt, change, discount, how much", pinned: false,
  });

  console.log("\nTrust, commerce and support");
  await seed("certificates", "demo-cert-learner", {
    profileId: learner, holderName: "Amine", type: "verified_level", level: "A1",
    pathId: "starter-a1", code: "ILE-DEMO-0001", status: "valid", proctored: false,
    issuedBy: admin, revokedReason: null,
  });
  await seed("subscriptions", "demo-sub-learner", {
    userId: learner, plan: "plus", status: "active", method: "voucher",
    startsAt: daysAgo(10), endsAt: daysAhead(20),
  });
  await seed("vouchers", "demo-voucher-1", {
    code: "PLUS30-DEMO-1", plan: "plus", days: 30, status: "unused", batch: "demo-batch",
    redeemedBy: null, redeemedAt: null,
  });
  await seed("vouchers", "demo-voucher-2", {
    code: "FAM90-DEMO-2", plan: "family", days: 90, status: "unused", batch: "demo-batch",
    redeemedBy: null, redeemedAt: null,
  });
  await seed("tickets", "demo-ticket-1", {
    userId: learner, email: "learner@demo.eritt.co.uk", name: "Amine", topic: "technical",
    subject: "Sound does not play in lesson 2", body: "The listening step stays silent on my phone.",
    status: "open", priority: "normal", assignee: null,
  });
  await seed("tickets", "demo-ticket-2", {
    userId: null, email: "visitor@example.com", name: "Guest", topic: "billing",
    subject: "Question about the family plan", body: "How many children can join one family plan?",
    status: "open", priority: "normal", assignee: null,
  });
  await seed("reports", "demo-report-1", {
    reporterId: learner, targetType: "content", targetId: "L02", reason: "error",
    details: "One vocabulary row shows an empty Arabic cell.", status: "open", handledBy: null,
  });
  await seed("role_requests", "demo-role-request-1", {
    userId: learner, userName: "Amine (demo learner)", role: "tutor",
    evidence: "I help classmates in English club every Friday.", status: "pending",
    decidedBy: null, decisionNote: null,
  });
  await seed("data_requests", "demo-data-request-1", {
    userId: learner, kind: "export", status: "pending", handledBy: null,
  });

  console.log("\nContent studio and logs");
  await seed("content_items", "demo-content-1", {
    slug: "demo-at-the-market", title: "At the Market: Asking for Fresh Prices", cefr: "A2",
    track: "General/Retail", ageStages: ["teen", "adult"], skills: ["speaking", "vocabulary"],
    localContext: "Weekly souk", objectives: ["Ask prices politely", "Compare two prices"],
    body: "Draft lesson body…", status: "in_review", authorId: teacher, reviewerId: admin,
    reviewNotes: null, checklist: ["objectives", "vocab", "exit-check"], version: 2, publishedAt: null,
  });
  await seed("content_items", "demo-content-2", {
    slug: "demo-bus-station", title: "At the Bus Station: Buying a Ticket", cefr: "A1",
    track: "General", ageStages: ["adult"], skills: ["listening", "speaking"],
    localContext: "Intercity bus", objectives: ["Buy a ticket", "Ask the departure time"],
    body: "Draft lesson body…", status: "draft", authorId: teacher, reviewerId: null,
    reviewNotes: null, checklist: [], version: 1, publishedAt: null,
  });
  await seed("notifications", "demo-notif-1", {
    userId: learner, kind: "streak", title: "٥ أيام متتالية! واصل",
    body: "أكمل مراجعة اليوم للحفاظ على سلسلتك.", href: "/review", readAt: null,
  });
  await seed("notifications", "demo-notif-2", {
    userId: learner, kind: "certificate", title: "Your A1 certificate is ready",
    body: "Download or share it from the certificates page.", href: "/certificates", readAt: null,
  });
  await seed("notifications", "demo-notif-3", {
    userId: teacher, kind: "submission", title: "1 submission waiting",
    body: "Amine sent an exit check for L02.", href: "/teach/submissions", readAt: null,
  });
  await seed("consents", "demo-consent-child", {
    subjectId: "demo-child-yacine", grantedBy: parent, purpose: "learning_progress",
    granted: true, policyVersion: "2026-12",
  });
  await seed("ai_logs", "demo-ai-1", {
    profileId: learner, lessonId: "L02",
    prompt: "How do I ask for the price politely?",
    reply: "Say: “How much is this, please?” — or “What’s the price of this one?”",
    flagged: false, rating: null,
  });
  await seed("audit_logs", "demo-audit-1", {
    actorId: admin, action: "seed.demo", targetType: "system", targetId: null,
    details: "Demo dataset applied by scripts/appwrite-seed.mjs",
  });

  console.log("\nDone. Sign in at /login — every demo account uses password " + PASSWORD);
};

main().catch((e) => {
  console.error(e instanceof AppwriteException ? `${e.code}: ${e.message}` : e);
  process.exit(1);
});
