// Appwrite schema for "I Love English" (errit.md §13, ERITTROLES.md §9–14).
// Every table is server-only: no client permissions, row security off. The
// Next.js server reads and writes with the API key after checking the user's
// role and scope (src/lib/rbac.ts). Re-run `npm run appwrite:setup` after edits.

const v = (key, size, opts = {}) => ({ type: "varchar", key, size, ...opts });
const text = (key, opts = {}) => ({ type: "text", key, ...opts });
const long = (key, opts = {}) => ({ type: "longtext", key, ...opts });
const int = (key, opts = {}) => ({ type: "integer", key, ...opts });
const float = (key, opts = {}) => ({ type: "float", key, ...opts });
const bool = (key, opts = {}) => ({ type: "boolean", key, ...opts });
const date = (key, opts = {}) => ({ type: "datetime", key, ...opts });
const en = (key, elements, opts = {}) => ({ type: "enum", key, elements, ...opts });
const idx = (key, columns, type = "key") => ({ key, columns, type });

export const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const AGE_STAGES = ["little", "explorer", "teen", "adult", "senior"];
export const MODES = ["quick", "steady", "intensive", "exam", "career", "conversation", "audio", "guided"];
export const GOALS = ["school", "job", "travel", "general", "exam", "trade"];
export const LANGS = ["ar", "fr", "en"];
export const ACCOUNT_STATES = ["active", "pending_consent", "restricted", "suspended", "pending_deletion"];
export const CONTENT_STATUS = ["draft", "in_review", "changes_requested", "approved", "published", "retired"];

export const tables = [
  {
    id: "profiles",
    name: "Learner and user profiles",
    columns: [
      v("profileId", 36, { required: true }),
      v("userId", 36), // empty for parent-managed child profiles
      v("managedBy", 36), // parent userId for child profiles
      v("name", 80, { required: true }),
      en("ageStage", AGE_STAGES),
      en("uiLanguage", LANGS),
      en("supportLanguage", ["ar", "fr"]),
      en("mode", MODES),
      en("goal", GOALS),
      v("profession", 60),
      v("wilaya", 40),
      en("cefrCurrent", CEFR),
      en("cefrGoal", CEFR),
      int("placementScore"),
      int("dailyMinutes"),
      int("xp", { default: 0 }),
      int("streakDays", { default: 0 }),
      date("lastActiveAt"),
      v("tracks", 40, { array: true }),
      v("errorProfile", 60, { array: true }),
      en("accountState", ACCOUNT_STATES),
      bool("consentData", { default: false }),
      bool("consentVoice", { default: false }),
      bool("consentMarketing", { default: false }),
      bool("lowData", { default: false }),
      bool("aiEnabled", { default: true }),
      int("screenTimeMinutes"),
      v("activeRole", 24),
      v("avatarFileId", 36), // Appwrite Storage file id in the `avatars` bucket
      bool("onboarded", { default: false }),
      bool("emailVerified", { default: false }),
    ],
    indexes: [idx("profileId_u", ["profileId"], "unique"), idx("userId_i", ["userId"]), idx("managedBy_i", ["managedBy"])],
  },
  {
    id: "lesson_progress",
    name: "Lesson progress records",
    columns: [
      v("profileId", 36, { required: true }),
      v("lessonId", 40, { required: true }),
      en("status", ["started", "completed"]),
      int("step", { default: 0 }),
      int("attempts", { default: 0 }),
      float("score"),
      int("timeSec", { default: 0 }),
      v("weakItems", 80, { array: true }),
      date("completedAt"),
      date("nextReview"),
    ],
    indexes: [idx("profile_lesson_u", ["profileId", "lessonId"], "unique"), idx("profile_i", ["profileId"])],
  },
  {
    id: "review_items",
    name: "Spaced repetition items",
    columns: [
      v("profileId", 36, { required: true }),
      v("itemKey", 120, { required: true }),
      v("lessonId", 40),
      v("front", 200, { required: true }),
      v("back", 300, { required: true }),
      float("ease", { default: 2.5 }),
      int("intervalDays", { default: 0 }),
      int("reps", { default: 0 }),
      int("lapses", { default: 0 }),
      date("dueAt", { required: true }),
    ],
    indexes: [idx("profile_item_u", ["profileId", "itemKey"], "unique"), idx("profile_due_i", ["profileId", "dueAt"])],
  },
  {
    id: "placements",
    name: "Placement test results",
    columns: [
      v("profileId", 36, { required: true }),
      int("score", { required: true }),
      int("total", { required: true }),
      en("level", CEFR, { required: true }),
      text("answers"),
    ],
    indexes: [idx("profile_i", ["profileId"])],
  },
  {
    id: "organizations",
    name: "Schools, centers and companies",
    columns: [
      v("name", 120, { required: true }),
      en("type", ["school", "university", "center", "company", "ngo"], { required: true }),
      v("wilaya", 40),
      int("licenses", { default: 0 }),
      v("adminIds", 36, { array: true }),
      date("contractEnd"),
      en("status", ["pending", "verified", "suspended"]),
    ],
    indexes: [],
  },
  {
    id: "classes",
    name: "Teacher classes",
    columns: [
      v("name", 80, { required: true }),
      v("teacherId", 36, { required: true }),
      v("orgId", 36),
      en("level", CEFR),
      v("joinCode", 12, { required: true }),
      v("learnerIds", 36, { array: true }),
      bool("archived", { default: false }),
    ],
    indexes: [idx("joinCode_u", ["joinCode"], "unique"), idx("teacher_i", ["teacherId"])],
  },
  {
    id: "assignments",
    name: "Class assignments",
    columns: [
      v("classId", 36, { required: true }),
      v("teacherId", 36, { required: true }),
      v("lessonId", 40, { required: true }),
      v("title", 140, { required: true }),
      text("instructions"),
      date("dueAt"),
    ],
    indexes: [idx("class_i", ["classId"]), idx("teacher_i", ["teacherId"])],
  },
  {
    id: "submissions",
    name: "Learner submissions (output, speaking, writing)",
    columns: [
      v("assignmentId", 36),
      v("classId", 36),
      v("profileId", 36, { required: true }),
      v("lessonId", 40, { required: true }),
      en("kind", ["output", "speaking", "writing", "exit"], { required: true }),
      long("body"),
      float("aiScore"),
      float("grade"),
      text("feedback"),
      en("status", ["submitted", "reviewed"], { required: true }),
      v("reviewedBy", 36),
      date("reviewedAt"),
    ],
    indexes: [idx("profile_i", ["profileId"]), idx("class_i", ["classId"]), idx("assignment_i", ["assignmentId"])],
  },
  {
    id: "consents",
    name: "Consent records (guardian and self)",
    columns: [
      v("subjectId", 36, { required: true }), // profileId
      v("grantedBy", 36, { required: true }), // userId
      en("purpose", ["learning_progress", "voice_storage", "ai_tutor", "marketing", "community"], { required: true }),
      bool("granted", { required: true }),
      v("policyVersion", 16, { required: true }),
    ],
    indexes: [idx("subject_i", ["subjectId"])],
  },
  {
    id: "certificates",
    name: "Issued certificates",
    columns: [
      v("profileId", 36, { required: true }),
      v("holderName", 80, { required: true }),
      en("type", ["completion", "verified_level"], { required: true }),
      en("level", CEFR, { required: true }),
      v("pathId", 40),
      v("code", 20, { required: true }),
      en("status", ["valid", "revoked"], { required: true }),
      bool("proctored", { default: false }),
      v("issuedBy", 36),
      text("revokedReason"),
    ],
    indexes: [idx("code_u", ["code"], "unique"), idx("profile_i", ["profileId"])],
  },
  {
    id: "content_items",
    name: "Content Studio lessons and workflow",
    columns: [
      v("slug", 60, { required: true }),
      v("title", 160, { required: true }),
      en("cefr", CEFR, { required: true }),
      v("track", 40),
      en("ageStages", AGE_STAGES, { array: true }),
      v("skills", 20, { array: true }),
      v("localContext", 120),
      v("objectives", 200, { array: true }),
      long("body"),
      en("status", CONTENT_STATUS, { required: true }),
      v("authorId", 36, { required: true }),
      v("reviewerId", 36),
      text("reviewNotes"),
      v("checklist", 40, { array: true }),
      int("version", { default: 1 }),
      date("publishedAt"),
    ],
    indexes: [idx("slug_u", ["slug"], "unique"), idx("status_i", ["status"]), idx("author_i", ["authorId"])],
  },
  {
    id: "role_requests",
    name: "Role applications and verification (W08)",
    columns: [
      v("userId", 36, { required: true }),
      v("userName", 80),
      v("role", 24, { required: true }),
      text("evidence"),
      en("status", ["pending", "approved", "rejected"], { required: true }),
      v("decidedBy", 36),
      text("decisionNote"),
    ],
    indexes: [idx("status_i", ["status"]), idx("user_i", ["userId"])],
  },
  {
    id: "subscriptions",
    name: "Plans and subscriptions",
    columns: [
      v("userId", 36, { required: true }),
      en("plan", ["free", "plus", "pro", "family", "institution"], { required: true }),
      en("status", ["active", "expired", "cancelled"], { required: true }),
      en("method", ["voucher", "cib", "edahabia", "baridimob", "card", "sponsored"]),
      date("startsAt", { required: true }),
      date("endsAt"),
    ],
    indexes: [idx("user_i", ["userId"])],
  },
  {
    id: "vouchers",
    name: "Prepaid voucher codes (W05)",
    columns: [
      v("code", 20, { required: true }),
      en("plan", ["plus", "pro", "family"], { required: true }),
      int("days", { required: true }),
      en("status", ["unused", "redeemed", "void"], { required: true }),
      v("batch", 40),
      v("redeemedBy", 36),
      date("redeemedAt"),
    ],
    indexes: [idx("code_u", ["code"], "unique"), idx("status_i", ["status"])],
  },
  {
    id: "tickets",
    name: "Help center and contact tickets",
    columns: [
      v("userId", 36),
      v("email", 120),
      v("name", 80),
      en("topic", ["account", "billing", "content", "technical", "safety", "partnership", "other"], { required: true }),
      v("subject", 160, { required: true }),
      text("body", { required: true }),
      en("status", ["open", "pending", "resolved"], { required: true }),
      en("priority", ["low", "normal", "high", "urgent"]),
      v("assignee", 36),
    ],
    indexes: [idx("status_i", ["status"]), idx("user_i", ["userId"])],
  },
  {
    id: "reports",
    name: "Moderation and safety reports (W11)",
    columns: [
      v("reporterId", 36),
      en("targetType", ["content", "user", "submission", "ai_output"], { required: true }),
      v("targetId", 60, { required: true }),
      en("reason", ["inappropriate", "error", "harassment", "child_safety", "spam", "other"], { required: true }),
      text("details"),
      en("status", ["open", "actioned", "dismissed", "escalated"], { required: true }),
      v("handledBy", 36),
    ],
    indexes: [idx("status_i", ["status"])],
  },
  {
    id: "notifications",
    name: "In-app notifications",
    columns: [
      v("userId", 36, { required: true }),
      v("kind", 32, { required: true }),
      v("title", 160, { required: true }),
      text("body"),
      v("href", 200),
      date("readAt"),
    ],
    indexes: [idx("user_i", ["userId"]), idx("user_read_i", ["userId", "readAt"])],
  },
  {
    id: "activity_events",
    name: "Typed learner activity events (smart tracking)",
    columns: [
      v("profileId", 36, { required: true }),
      v("type", 24, { required: true }), // visit | dashboard | review | practice | lesson | ...
      v("refKey", 120), // page href, lesson slug, …
      v("dayKey", 10, { required: true }), // YYYY-MM-DD — dedupe window
      int("hits", { default: 1 }), // repeat visits within the day accumulate
    ],
    indexes: [
      idx("profile_day_type_ref_u", ["profileId", "dayKey", "type", "refKey"], "unique"),
      idx("profile_day_i", ["profileId", "dayKey"]),
      idx("profile_type_ref_i", ["profileId", "type", "refKey"]),
    ],
  },
  {
    id: "feedback_messages",
    name: "Teacher <-> learner feedback threads",
    columns: [
      v("learnerId", 36, { required: true }), // learner profile id
      v("teacherId", 36, { required: true }), // teacher user id
      v("submissionId", 36), // thread anchor; empty = general conversation
      v("authorId", 36, { required: true }), // user id of the writer
      bool("fromTeacher", { default: false }),
      text("body", { required: true }),
      date("readAt"),
    ],
    indexes: [idx("learner_i", ["learnerId"]), idx("teacher_i", ["teacherId"]), idx("submission_i", ["submissionId"])],
  },
  {
    id: "notes",
    name: "Learner personal notes",
    columns: [
      v("profileId", 36, { required: true }),
      v("lessonId", 40),
      v("title", 120, { required: true }),
      text("body"),
      bool("pinned", { default: false }),
    ],
    indexes: [idx("profile_i", ["profileId"])],
  },
  {
    id: "materials",
    name: "Class materials shared by teachers (video, pdf, slides, link)",
    columns: [
      v("classId", 36, { required: true }),
      v("teacherId", 36, { required: true }),
      v("title", 140, { required: true }),
      en("kind", ["video", "pdf", "slides", "link"], { required: true }),
      v("url", 500, { required: true }),
      v("lessonId", 40),
      text("note"),
    ],
    indexes: [idx("class_i", ["classId"]), idx("teacher_i", ["teacherId"]), idx("lesson_i", ["lessonId"])],
  },
  {
    id: "data_requests",
    name: "Data export and deletion requests (W09)",
    columns: [
      v("userId", 36, { required: true }),
      en("kind", ["export", "delete"], { required: true }),
      en("status", ["pending", "completed", "rejected"], { required: true }),
      v("handledBy", 36),
    ],
    indexes: [idx("status_i", ["status"]), idx("user_i", ["userId"])],
  },
  {
    id: "email_tokens",
    name: "Email verification and reset tokens",
    columns: [
      v("userId", 36, { required: true }),
      v("email", 190, { required: true }),
      v("tokenHash", 64, { required: true }),
      en("purpose", ["signup_confirm", "password_reset", "email_change"], { required: true }),
      date("expiresAt", { required: true }),
      date("usedAt"),
      v("meta", 200),
    ],
    indexes: [idx("token_u", ["tokenHash"], "unique"), idx("user_tok_i", ["userId"])],
  },
  {
    id: "ai_logs",
    name: "AI tutor interaction log (§9.5)",
    columns: [
      v("profileId", 36, { required: true }),
      v("lessonId", 40),
      text("prompt", { required: true }),
      text("reply", { required: true }),
      bool("flagged", { default: false }),
      int("rating"),
    ],
    indexes: [idx("profile_i", ["profileId"]), idx("flagged_i", ["flagged"])],
  },
  {
    id: "audit_logs",
    name: "Audit trail (§14.3)",
    columns: [
      v("actorId", 36, { required: true }),
      v("action", 60, { required: true }),
      v("targetType", 32),
      v("targetId", 60),
      text("details"),
    ],
    indexes: [idx("actor_i", ["actorId"]), idx("action_i", ["action"])],
  },
];
