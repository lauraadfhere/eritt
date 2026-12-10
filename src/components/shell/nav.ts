import type { Localized } from "@/lib/content/types";

export const PUBLIC_NAV: { href: string; label: Localized }[] = [
  { href: "/lessons", label: { ar: "الدروس", en: "Lessons", fr: "Leçons" } },
  { href: "/path", label: { ar: "مسارات التعلّم", en: "Learning paths", fr: "Parcours" } },
  { href: "/professions", label: { ar: "المهن والحرف", en: "Professions", fr: "Métiers" } },
  { href: "/how-it-works", label: { ar: "كيف نعمل", en: "How it works", fr: "Fonctionnement" } },
  { href: "/pricing", label: { ar: "الأسعار", en: "Pricing", fr: "Tarifs" } },
  { href: "/partnerships", label: { ar: "للمدارس والشركاء", en: "Schools and partners", fr: "Écoles et partenaires" } },
  { href: "/help", label: { ar: "المساعدة", en: "Help", fr: "Aide" } },
];

export const LEARNER_NAV: { href: string; label: Localized }[] = [
  { href: "/dashboard", label: { ar: "لوحتي", en: "Dashboard", fr: "Tableau de bord" } },
  { href: "/planner", label: { ar: "المخطّط", en: "Planner", fr: "Planning" } },
  { href: "/path", label: { ar: "مساري", en: "My path", fr: "Mon parcours" } },
  { href: "/review", label: { ar: "المراجعة", en: "Review", fr: "Révision" } },
  { href: "/practice", label: { ar: "التمارين", en: "Practice", fr: "Exercices" } },
  { href: "/ai-practice", label: { ar: "المحادثة", en: "Conversation", fr: "Conversation" } },
  { href: "/simmu", label: { ar: "SimmuAI الصوتي", en: "SimmuAI Speech", fr: "SimmuAI Parole" } },
  { href: "/palaril", label: { ar: "PALARIL الكاتب", en: "PALARIL Writer", fr: "PALARIL Écrivain" } },
  { href: "/vocabulary", label: { ar: "المفردات", en: "Vocabulary", fr: "Vocabulaire" } },
  { href: "/materials", label: { ar: "المواد", en: "Materials", fr: "Supports" } },
  { href: "/notes", label: { ar: "ملاحظاتي", en: "Notes", fr: "Notes" } },
  { href: "/feedback", label: { ar: "ملاحظات الأستاذ", en: "Teacher feedback", fr: "Retours" } },
  { href: "/progress", label: { ar: "تقدّمي", en: "Progress", fr: "Progrès" } },
  { href: "/certificates", label: { ar: "الشهادات", en: "Certificates", fr: "Certificats" } },
  { href: "/subscription", label: { ar: "الاشتراك", en: "Plan", fr: "Abonnement" } },
  { href: "/notifications", label: { ar: "الإشعارات", en: "Notifications", fr: "Notifications" } },
  { href: "/profile", label: { ar: "الملف", en: "Profile", fr: "Profil" } },
];

// Routes that swap the site header for the learner sidebar when signed in.
export const LEARNER_SHELL_ROUTES = [...LEARNER_NAV.map((i) => i.href), "/references", "/tracks"];
