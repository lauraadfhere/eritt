// Row shapes for the Appwrite tables (scripts/appwrite-schema.mjs).
export type Cefr = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type AgeStage = "little" | "explorer" | "teen" | "adult" | "senior";
export type Mode = "quick" | "steady" | "intensive" | "exam" | "career" | "conversation" | "audio" | "guided";
export type Goal = "school" | "job" | "travel" | "general" | "exam" | "trade";
export type UiLang = "ar" | "fr" | "en";

export type Profile = {
  profileId: string;
  userId: string | null;
  managedBy: string | null;
  name: string;
  ageStage: AgeStage | null;
  uiLanguage: UiLang | null;
  supportLanguage: "ar" | "fr" | null;
  mode: Mode | null;
  goal: Goal | null;
  profession: string | null;
  wilaya: string | null;
  cefrCurrent: Cefr | null;
  cefrGoal: Cefr | null;
  placementScore: number | null;
  dailyMinutes: number | null;
  xp: number;
  streakDays: number;
  lastActiveAt: string | null;
  tracks: string[];
  errorProfile: string[];
  accountState: "active" | "pending_consent" | "restricted" | "suspended" | "pending_deletion" | null;
  consentData: boolean;
  consentVoice: boolean;
  consentMarketing: boolean;
  lowData: boolean;
  aiEnabled: boolean;
  screenTimeMinutes: number | null;
  activeRole: string | null;
  avatarFileId: string | null;
  onboarded: boolean;
  emailVerified: boolean;
};

export type LessonProgress = {
  profileId: string;
  lessonId: string;
  status: "started" | "completed";
  step: number;
  attempts: number;
  score: number | null;
  timeSec: number;
  weakItems: string[];
  completedAt: string | null;
  nextReview: string | null;
};

export type ReviewItem = {
  profileId: string;
  itemKey: string;
  lessonId: string | null;
  front: string;
  back: string;
  ease: number;
  intervalDays: number;
  reps: number;
  lapses: number;
  dueAt: string;
};

export type ClassRow = {
  name: string;
  teacherId: string;
  orgId: string | null;
  level: Cefr | null;
  joinCode: string;
  learnerIds: string[];
  archived: boolean;
};

export type Assignment = {
  classId: string;
  teacherId: string;
  lessonId: string;
  title: string;
  instructions: string | null;
  dueAt: string | null;
};

export type Submission = {
  assignmentId: string | null;
  classId: string | null;
  profileId: string;
  lessonId: string;
  kind: "output" | "speaking" | "writing" | "exit";
  body: string | null;
  aiScore: number | null;
  grade: number | null;
  feedback: string | null;
  status: "submitted" | "reviewed";
  reviewedBy: string | null;
  reviewedAt: string | null;
};

export type Certificate = {
  profileId: string;
  holderName: string;
  type: "completion" | "verified_level";
  level: Cefr;
  pathId: string | null;
  code: string;
  status: "valid" | "revoked";
  proctored: boolean;
  issuedBy: string | null;
  revokedReason: string | null;
};

export type ContentStatus = "draft" | "in_review" | "changes_requested" | "approved" | "published" | "retired";
export type ContentItem = {
  slug: string;
  title: string;
  cefr: Cefr;
  track: string | null;
  ageStages: AgeStage[];
  skills: string[];
  localContext: string | null;
  objectives: string[];
  body: string | null;
  status: ContentStatus;
  authorId: string;
  reviewerId: string | null;
  reviewNotes: string | null;
  checklist: string[];
  version: number;
  publishedAt: string | null;
};

export type RoleRequest = {
  userId: string;
  userName: string | null;
  role: string;
  evidence: string | null;
  status: "pending" | "approved" | "rejected";
  decidedBy: string | null;
  decisionNote: string | null;
};

export type Subscription = {
  userId: string;
  plan: "free" | "plus" | "pro" | "family" | "institution";
  status: "active" | "expired" | "cancelled";
  method: string | null;
  startsAt: string;
  endsAt: string | null;
};

export type Voucher = {
  code: string;
  plan: "plus" | "pro" | "family";
  days: number;
  status: "unused" | "redeemed" | "void";
  batch: string | null;
  redeemedBy: string | null;
  redeemedAt: string | null;
};

export type Ticket = {
  userId: string | null;
  email: string | null;
  name: string | null;
  topic: "account" | "billing" | "content" | "technical" | "safety" | "partnership" | "other";
  subject: string;
  body: string;
  status: "open" | "pending" | "resolved";
  priority: "low" | "normal" | "high" | "urgent" | null;
  assignee: string | null;
};

export type Report = {
  reporterId: string | null;
  targetType: "content" | "user" | "submission" | "ai_output";
  targetId: string;
  reason: "inappropriate" | "error" | "harassment" | "child_safety" | "spam" | "other";
  details: string | null;
  status: "open" | "actioned" | "dismissed" | "escalated";
  handledBy: string | null;
};

export type Notification = { userId: string; kind: string; title: string; body: string | null; href: string | null; readAt: string | null };
export type ActivityEvent = { profileId: string; type: string; refKey: string | null; dayKey: string; hits: number };
export type FeedbackMessage = { learnerId: string; teacherId: string; submissionId: string | null; authorId: string; fromTeacher: boolean; body: string; readAt: string | null };
export type Note = { profileId: string; lessonId: string | null; title: string; body: string | null; pinned: boolean };
export type MaterialKind = "video" | "pdf" | "slides" | "link";
export type Material = { classId: string; teacherId: string; title: string; kind: MaterialKind; url: string; lessonId: string | null; note: string | null };
export type DataRequest = { userId: string; kind: "export" | "delete"; status: "pending" | "completed" | "rejected"; handledBy: string | null };
export type Consent = { subjectId: string; grantedBy: string; purpose: string; granted: boolean; policyVersion: string };
export type Placement = { profileId: string; score: number; total: number; level: Cefr; answers: string | null };
export type AuditLog = { actorId: string; action: string; targetType: string | null; targetId: string | null; details: string | null };
