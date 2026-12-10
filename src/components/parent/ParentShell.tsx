import type { ReactNode } from "react";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Globe, GraduationCap, LayoutDashboard, LogOut, Settings, UserPlus, Users } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { logoutAction } from "@/lib/auth/actions";
import { getSession } from "@/lib/session";
import { pick, type Localized } from "@/lib/content/types";

// Parent space chrome: a dedicated TOP navigation bar — deliberately different
// from the learner area's yellow left sidebar.
const NAV: { href: string; icon: typeof Users; label: Localized }[] = [
  { href: "/parent", icon: Users, label: { ar: "الأطفال", en: "Children", fr: "Enfants" } },
  { href: "/parent#add", icon: UserPlus, label: { ar: "أضف طفلاً", en: "Add a child", fr: "Ajouter un enfant" } },
  { href: "/dashboard", icon: GraduationCap, label: { ar: "تعلّمي", en: "My learning", fr: "Mon apprentissage" } },
  { href: "/profile", icon: Settings, label: { ar: "حسابي", en: "My account", fr: "Mon compte" } },
];

export async function ParentShell({ active = "/parent", children }: { active?: string; children: ReactNode }) {
  const session = await getSession();
  if (!session) return <>{children}</>;
  const locale = await getLocale();
  const t = (v: Localized) => pick(locale, v);
  const p = session.active;

  const linkCls = (isActive: boolean) =>
    `inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition ${
      isActive ? "bg-ink text-sun shadow-sm" : "text-ink/60 hover:bg-panel hover:text-ink"
    }`;

  return (
    <div className="min-h-[70vh] bg-panel/60 pb-16">
      <header className="sticky top-0 z-40 border-b border-rule bg-white/95 shadow-[0_1px_0_rgba(20,20,20,0.04)] backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href="/parent" className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-sun shadow-sm">
              <LayoutDashboard className="size-5 text-ink" aria-hidden />
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-[15px] font-black tracking-tight text-ink">
                {t({ ar: "مساحة الولي", en: "Parent space", fr: "Espace parent" })}
              </span>
              <span className="block text-[11px] font-medium text-muted">
                {t({ ar: "تحكّم العائلة", en: "Family controls", fr: "Contrôle familial" })}
              </span>
            </span>
          </Link>

          <nav
            aria-label={t({ ar: "صفحات الولي", en: "Parent pages", fr: "Pages parent" })}
            className="no-scrollbar mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
          >
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className={linkCls(item.href === active)}>
                <item.icon className="size-4" aria-hidden />
                {t(item.label)}
              </Link>
            ))}
          </nav>

          <div className="ms-auto flex shrink-0 items-center gap-2.5">
            <Link
              href="/"
              className="hidden h-10 items-center gap-2 rounded-full border border-rule px-4 text-[13px] font-bold text-ink/70 transition hover:border-ink/30 hover:text-ink md:inline-flex"
            >
              <Globe className="size-4" aria-hidden />
              {t({ ar: "الموقع", en: "Site", fr: "Site" })}
            </Link>
            <Link href="/profile" className="flex items-center gap-2.5 rounded-full py-1 pe-1 ps-2 transition hover:bg-panel">
              <span className="hidden text-end leading-tight lg:block">
                <span className="block max-w-[140px] truncate text-[13px] font-bold text-ink">{p.name}</span>
                <span className="block text-[11px] font-medium text-muted">
                  {t({ ar: "ولي", en: "Parent", fr: "Parent" })}
                </span>
              </span>
              <Avatar name={p.name} fileId={p.avatarFileId} size="sm" className="ring-rule" />
            </Link>
            <form action={logoutAction}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                title={t({ ar: "خروج", en: "Sign out", fr: "Déconnexion" })}
                aria-label={t({ ar: "خروج", en: "Sign out", fr: "Déconnexion" })}
                className="grid size-10 place-items-center rounded-full border border-rule text-ink/60 transition hover:border-ink/30 hover:bg-ink hover:text-sun"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
