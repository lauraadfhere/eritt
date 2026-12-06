import { getUser } from "@/lib/session";
import { Query, count, list, update } from "@/lib/db";
import type { Notification } from "@/lib/types";

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// Live notification feed for the bell: unread count + latest items.
// `?since=<iso>` lets the client detect brand-new items for toasts.
export async function GET() {
  const user = await getUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const [unread, items] = await Promise.all([
    count("notifications", [Query.equal("userId", user.id), Query.isNull("readAt")]),
    list<Notification>("notifications", [Query.equal("userId", user.id), Query.orderDesc("$createdAt"), Query.limit(15)]),
  ]);
  return json({
    unread,
    items: items.map((n) => ({ id: n.$id, kind: n.kind, title: n.title, body: n.body, href: n.href, read: Boolean(n.readAt), at: n.$createdAt })),
  });
}

// Mark read: { ids: string[] } or { all: true }. Only the owner's rows.
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const body = (await req.json().catch(() => ({}))) as { ids?: unknown; all?: unknown };
  const ids = Array.isArray(body.ids) ? body.ids.filter((x): x is string => typeof x === "string").slice(0, 100) : [];
  const rows = await list<Notification>("notifications", [
    Query.equal("userId", user.id),
    Query.isNull("readAt"),
    ...(body.all === true ? [] : [Query.equal("$id", ids.length ? ids : ["-"])]),
    Query.limit(200),
  ]);
  const now = new Date().toISOString();
  await Promise.all(rows.map((r) => update<Notification>("notifications", r.$id, { readAt: now })));
  return json({ ok: true, marked: rows.length });
}
