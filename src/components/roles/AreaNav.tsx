import { getLocale } from "next-intl/server";
import { SubNav } from "@/components/shell/SubNav";
import { pick, type Localized } from "@/lib/content/types";
import { adminSections } from "@/lib/rbac";
import { getUser } from "@/lib/session";

const TEACH: { href: string; label: Localized }[] = [
  { href: "/teach", label: { ar: "أقسامي", en: "My classes", fr: "Mes classes" } },
  { href: "/teach/submissions", label: { ar: "أعمال للتقييم", en: "Submissions", fr: "Copies à corriger" } },
  { href: "/teach/feedback", label: { ar: "صندوق الملاحظات", en: "Feedback inbox", fr: "Retours" } },
  { href: "/lessons", label: { ar: "مكتبة الدروس", en: "Lesson library", fr: "Bibliothèque" } },
];

const STUDIO: { href: string; label: Localized }[] = [
  { href: "/studio", label: { ar: "كل المحتوى", en: "All content", fr: "Tout le contenu" } },
  { href: "/studio?status=in_review", label: { ar: "قيد المراجعة", en: "In review", fr: "En relecture" } },
  { href: "/studio/new", label: { ar: "درس جديد", en: "New lesson", fr: "Nouvelle leçon" } },
];

export async function AreaNav({ area, active, context }: { area: "teach" | "studio" | "admin"; active: string; context?: string }) {
  const locale = await getLocale();
  const user = await getUser();
  const items = area === "teach" ? TEACH : area === "studio" ? STUDIO : adminSections(user?.roles ?? []);
  const label = { teach: { ar: "التدريس", en: "Teaching", fr: "Enseignement" }, studio: { ar: "استوديو المحتوى", en: "Content studio", fr: "Studio" }, admin: { ar: "الإدارة", en: "Administration", fr: "Administration" } }[area];
  return <SubNav label={pick(locale, label)} context={context} items={items.map((i) => ({ href: i.href, label: pick(locale, i.label), active: i.href === active }))} />;
}
