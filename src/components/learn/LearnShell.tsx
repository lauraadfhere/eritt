import type { ReactNode } from "react";
import { getLocale } from "next-intl/server";
import { LearnerSidebar } from "./LearnerSidebar";
import { ActivityTracker } from "./ActivityTracker";
import { LEARNER_NAV } from "@/components/shell/nav";
import { pick, type Localized } from "@/lib/content/types";
import { getSession } from "@/lib/session";
import { staffAreas } from "@/lib/rbac";
import { unreadCount } from "@/lib/db";

const copy = {
  nav: { ar: "صفحات المتعلم", en: "Learner pages", fr: "Pages apprenant" },
  spaces: { ar: "مساحاتك الأخرى", en: "Your spaces", fr: "Vos espaces" },
  space: { ar: "مساحة", en: "space", fr: "Espace" },
  signOut: { ar: "خروج", en: "Sign out", fr: "Déconnexion" },
  level: { ar: "المستوى", en: "Level", fr: "Niveau" },
};

// Learner app chrome: the collapsible red sidebar on every learner page.
// Public pages render {children} untouched when there is no session.
export async function LearnShell({ active, children }: { active?: string; full?: boolean; children: ReactNode }) {
  const session = await getSession();
  if (!session) return <>{children}</>;

  const locale = await getLocale();
  const t = (v: Localized) => pick(locale, v);
  const p = session.active;
  const managing = p.$id !== session.profile.$id;
  const items = LEARNER_NAV.map((item) => ({
    href: item.href,
    label: t(item.label),
    active: item.href === active,
  }));
  const unread = await unreadCount(session.user.id);
  const areas = staffAreas(session.user.roles).map((a) => ({
    href: a.href,
    label: t(a.label),
    active: a.href === active,
  }));

  return (
    <LearnerSidebar
      items={items}
      areas={areas}
      name={p.name}
      avatarFileId={p.avatarFileId}
      locale={locale}
      unread={unread}
      levelLabel={managing ? `${t(copy.space)} ${p.name}` : p.cefrCurrent ? `${t(copy.level)} ${p.cefrCurrent}` : t({ ar: "متعلّم", en: "Learner", fr: "Apprenant" })}
      labels={{
        nav: t(copy.nav),
        spaces: t(copy.spaces),
        signOut: t(copy.signOut),
        resetPassword: t({ ar: "إعادة كلمة المرور", en: "Reset password", fr: "Réinitialiser" }),
        backToSite: t({ ar: "العودة للموقع", en: "Back to site", fr: "Retour au site" }),
        hideSidebar: t({ ar: "إخفاء الشريط", en: "Hide sidebar", fr: "Masquer la barre" }),
        showSidebar: t({ ar: "إظهار الشريط", en: "Show sidebar", fr: "Afficher la barre" }),
      }}
    >
      <ActivityTracker type={(active ?? "visit").replace(/^\//, "")} refKey={active} />
      {children}
    </LearnerSidebar>
  );
}
