// Central authorization (ERITTROLES.md §9 permission catalogue, §8.4 separation
// of duties, §14 RBAC/ABAC). Roles are Appwrite user labels; scope constraints
// (class owner, guardian, author ≠ reviewer) are checked by the data layer.
// No feature should test labels directly: call can(roles, permission).

import type { Localized } from "@/lib/content/types";

export const ROLES = {
  learner: { code: "R02", name: { ar: "متعلم", en: "Learner", fr: "Apprenant" }, home: "/dashboard", staff: false },
  parent: { code: "R05", name: { ar: "ولي أمر", en: "Parent / Guardian", fr: "Parent / Tuteur" }, home: "/parent", staff: false },
  teacher: { code: "R07", name: { ar: "أستاذ", en: "Teacher", fr: "Enseignant" }, home: "/teach", staff: false },
  tutor: { code: "R08", name: { ar: "مدرّس خاص", en: "Private tutor", fr: "Tuteur privé" }, home: "/teach", staff: false },
  author: { code: "R14", name: { ar: "مؤلف محتوى", en: "Content author", fr: "Auteur de contenu" }, home: "/studio", staff: true },
  reviewer: { code: "R15", name: { ar: "مراجع محتوى", en: "Content reviewer", fr: "Relecteur de contenu" }, home: "/studio", staff: true },
  support: { code: "R19", name: { ar: "وكيل دعم", en: "Support agent", fr: "Agent de support" }, home: "/admin/support", staff: true },
  moderator: { code: "R20", name: { ar: "مشرف مجتمع", en: "Community moderator", fr: "Modérateur" }, home: "/admin/support", staff: true },
  finance: { code: "R21", name: { ar: "مسؤول مالي", en: "Finance officer", fr: "Responsable financier" }, home: "/admin/vouchers", staff: true },
  assessor: { code: "R29", name: { ar: "مسؤول التقييم", en: "Assessment lead", fr: "Responsable évaluation" }, home: "/admin/certificates", staff: true },
  admin: { code: "R26", name: { ar: "مدير المنصة", en: "Platform admin", fr: "Administrateur" }, home: "/admin", staff: true },
  superadmin: { code: "R28", name: { ar: "المدير الأعلى", en: "Super admin", fr: "Super administrateur" }, home: "/admin", staff: true },
} as const satisfies Record<string, { code: string; name: Localized; home: string; staff: boolean }>;

export type Role = keyof typeof ROLES;
export const ROLE_KEYS = Object.keys(ROLES) as Role[];

// Roles a user may apply for from their profile (W08 teacher verification etc.).
export const APPLICABLE_ROLES: Role[] = ["parent", "teacher", "tutor", "author"];
// Roles that are granted on request without review (low risk, self-scope only).
export const SELF_SERVICE_ROLES: Role[] = ["parent"];

const P = {
  "lesson.play": ["learner", "parent", "teacher", "tutor", "author", "reviewer", "admin", "superadmin"],
  "lesson.preview": ["teacher", "tutor", "author", "reviewer", "admin", "superadmin"],
  "review.practice": ["learner", "parent", "teacher", "tutor"],
  "class.join": ["learner"],
  "assignment.submit": ["learner"],
  "children.manage": ["parent"],
  "progress.read.child": ["parent"],
  "class.manage": ["teacher", "tutor"],
  "assignment.create": ["teacher", "tutor"],
  "submission.review": ["teacher", "tutor"],
  "content.draft": ["author", "admin", "superadmin"],
  "content.review": ["reviewer", "admin", "superadmin"],
  "content.publish": ["reviewer"],
  "content.retire": ["reviewer", "admin", "superadmin"],
  "support.ticket.handle": ["support", "admin", "superadmin"],
  "account.lookup.limited": ["support", "admin", "superadmin"],
  "report.triage": ["moderator", "admin", "superadmin"],
  "voucher.generate": ["finance", "admin", "superadmin"],
  "voucher.redeem": ["learner", "parent"],
  "cert.issue": ["assessor", "admin", "superadmin"],
  "cert.revoke": ["assessor", "admin", "superadmin"],
  "role.grant.global": ["admin", "superadmin"],
  "role.grant.super": ["superadmin"],
  "audit.read": ["admin", "superadmin"],
  "dsr.handle": ["admin", "superadmin"],
  "analytics.agg": ["admin", "superadmin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof P;

export function can(roles: readonly string[], permission: Permission): boolean {
  return (P[permission] as readonly string[]).some((r) => roles.includes(r));
}

export function isRole(value: string): value is Role {
  return value in ROLES;
}

// §8.4: Platform Admin cannot grant Super Admin; only Super Admin grants admin-tier roles.
export function canGrant(actorRoles: readonly string[], role: Role): boolean {
  if (role === "superadmin" || role === "admin") return can(actorRoles, "role.grant.super");
  return can(actorRoles, "role.grant.global");
}

// §8.4: an author cannot approve their own content.
export function canReviewContent(actorId: string, actorRoles: readonly string[], authorId: string) {
  return can(actorRoles, "content.review") && actorId !== authorId;
}

export function staffAreas(roles: readonly string[]) {
  const areas: { href: string; label: Localized }[] = [];
  if (can(roles, "children.manage")) areas.push({ href: "/parent", label: { ar: "أبنائي", en: "My children", fr: "Mes enfants" } });
  if (can(roles, "class.manage")) areas.push({ href: "/teach", label: { ar: "التدريس", en: "Teaching", fr: "Enseignement" } });
  if (can(roles, "content.draft") || can(roles, "content.review"))
    areas.push({ href: "/studio", label: { ar: "استوديو المحتوى", en: "Content studio", fr: "Studio de contenu" } });
  if (adminSections(roles).length) areas.push({ href: adminSections(roles)[0].href, label: { ar: "الإدارة", en: "Administration", fr: "Administration" } });
  return areas;
}

export function adminSections(roles: readonly string[]) {
  const all: { href: string; label: Localized; permission: Permission }[] = [
    { href: "/admin", label: { ar: "نظرة عامة", en: "Overview", fr: "Vue d'ensemble" }, permission: "analytics.agg" },
    { href: "/admin/users", label: { ar: "المستخدمون والأدوار", en: "Users and roles", fr: "Utilisateurs et rôles" }, permission: "account.lookup.limited" },
    { href: "/admin/requests", label: { ar: "طلبات الأدوار", en: "Role requests", fr: "Demandes de rôle" }, permission: "role.grant.global" },
    { href: "/admin/support", label: { ar: "الدعم والإشراف", en: "Support and moderation", fr: "Support et modération" }, permission: "support.ticket.handle" },
    { href: "/admin/certificates", label: { ar: "الشهادات", en: "Certificates", fr: "Certificats" }, permission: "cert.issue" },
    { href: "/admin/vouchers", label: { ar: "القسائم", en: "Vouchers", fr: "Coupons" }, permission: "voucher.generate" },
    { href: "/admin/privacy", label: { ar: "طلبات البيانات", en: "Data requests", fr: "Demandes de données" }, permission: "dsr.handle" },
    { href: "/admin/audit", label: { ar: "سجل التدقيق", en: "Audit log", fr: "Journal d'audit" }, permission: "audit.read" },
  ];
  return all.filter((s) => can(roles, s.permission) || (s.href === "/admin/support" && can(roles, "report.triage")));
}
