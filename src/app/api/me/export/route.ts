import { getSession } from "@/lib/session";
import { Query, audit, list } from "@/lib/db";

// Data subject export (W09, data.export.own / .child): everything we hold for
// the signed-in user and the child profiles they manage.
export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ error: "unauthorized" }, { status: 401 });
  const uid = session.user.id;
  const children = await list("profiles", [Query.equal("managedBy", uid), Query.limit(20)]);
  const profileIds = [uid, ...children.map((c) => c.$id)];
  const byProfile = (table: Parameters<typeof list>[0]) => list(table, [Query.equal("profileId", profileIds), Query.limit(1000)]);
  const [progress, reviews, placements, submissions, certificates, aiLogs, subscriptions, tickets, notifications, consents] = await Promise.all([
    byProfile("lesson_progress"),
    byProfile("review_items"),
    byProfile("placements"),
    byProfile("submissions"),
    byProfile("certificates"),
    byProfile("ai_logs"),
    list("subscriptions", [Query.equal("userId", uid), Query.limit(100)]),
    list("tickets", [Query.equal("userId", uid), Query.limit(100)]),
    list("notifications", [Query.equal("userId", uid), Query.limit(500)]),
    list("consents", [Query.equal("subjectId", profileIds), Query.limit(500)]),
  ]);
  await audit(uid, "dsr.export.download", "user", uid);
  const body = {
    exportedAt: new Date().toISOString(),
    account: { id: uid, name: session.user.name, email: session.user.email, roles: session.user.roles },
    profile: session.profile,
    children,
    progress,
    reviews,
    placements,
    submissions,
    certificates,
    aiLogs,
    subscriptions,
    tickets,
    notifications,
    consents,
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="i-love-english-data-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
