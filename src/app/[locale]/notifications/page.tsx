import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { EmptyState, Page, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { requireSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { markNotificationsRead } from "@/lib/actions/learn";
import { Query, list } from "@/lib/db";
import type { Notification } from "@/lib/types";
import { LearnShell } from "@/components/learn/LearnShell";

export async function generateMetadata({ params }: PageProps<"/[locale]/notifications">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "الإشعارات", en: "Notifications", fr: "Notifications" }) };
}

export default async function NotificationsPage({ params }: PageProps<"/[locale]/notifications">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await requireSession();
  const items = await list<Notification>("notifications", [Query.equal("userId", session.user.id), Query.orderDesc("$createdAt"), Query.limit(50)]);
  const unread = items.filter((n) => !n.readAt).length;

  return (
    <>
      <HeroBanner title={t({ ar: "الإشعارات", en: "Notifications", fr: "Notifications" })} description={t({ ar: `${unread} غير مقروءة`, en: `${unread} unread`, fr: `${unread} non lues` })}>
        {unread > 0 && (
          <form action={markNotificationsRead}>
            <input type="hidden" name="locale" value={locale} />
            <Submit variant="secondary" size="sm">{t({ ar: "علّمها كلها مقروءة", en: "Mark all as read", fr: "Tout marquer comme lu" })}</Submit>
          </form>
        )}
      </HeroBanner>
      <LearnShell active="/notifications">
        <Page narrow>
        {items.length === 0 ? (
          <EmptyState>{t({ ar: "لا إشعارات بعد.", en: "No notifications yet.", fr: "Aucune notification." })}</EmptyState>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {items.map((n) => (
              <li key={n.$id} className={`flex gap-3 px-2 py-3 ${n.readAt ? "" : "bg-info-soft"}`}>
                <span className={`mt-2 size-2 shrink-0 ${n.readAt ? "bg-transparent" : "bg-brand"}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  {n.href ? <Link href={n.href} className="text-[15px] font-medium text-link hover:underline">{n.title}</Link> : <p className="text-[15px] font-medium">{n.title}</p>}
                  {n.body && <p className="text-[13px] text-muted">{n.body}</p>}
                </div>
                <time className="shrink-0 text-[12px] text-muted" dateTime={n.$createdAt}>{new Date(n.$createdAt).toLocaleDateString(locale)}</time>
              </li>
            ))}
          </ul>
        )}
      </Page>
      </LearnShell>
    </>
  );
}
