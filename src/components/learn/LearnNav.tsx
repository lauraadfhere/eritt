import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const items = [
  { href: "/dashboard", ar: "لوحتي", en: "Dashboard" },
  { href: "/path", ar: "المسار", en: "Path" },
  { href: "/practice", ar: "التمارين", en: "Practice" },
  { href: "/ai-practice", ar: "المحادثة", en: "AI practice" },
  { href: "/vocabulary", ar: "المفردات", en: "Vocabulary" },
  { href: "/progress", ar: "تقدّمي", en: "Progress" },
  { href: "/certificates", ar: "الشهادات", en: "Certificates" },
  { href: "/subscription", ar: "الاشتراك", en: "Subscription" },
  { href: "/profile", ar: "الملف", en: "Profile" },
  { href: "/help", ar: "المساعدة", en: "Help" },
] as const;

export async function LearnNav() {
  const locale = await getLocale();
  return (
    <nav
      aria-label={locale === "en" ? "Learner pages" : "صفحات المتعلم"}
      className="border-b border-line bg-panel"
    >
      <ul className="mx-auto flex w-full max-w-6xl gap-1 overflow-x-auto px-5 py-2 text-sm">
        {items.map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              className="inline-block rounded-full px-3 py-1.5 font-medium text-muted transition hover:bg-white hover:text-primary-dark"
            >
              {locale === "en" ? item.en : item.ar}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
