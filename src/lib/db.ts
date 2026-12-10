import "server-only";
import { cache } from "react";
import { ID, Query, AppwriteException, type Models } from "@/lib/appwrite/sdk";
import { createAdminClient } from "@/lib/appwrite/server";
import { appwriteConfig } from "@/lib/appwrite/config";

// Thin typed wrapper over Appwrite TablesDB. Tables are server-only (see
// scripts/appwrite-schema.mjs); every caller must authorize first via
// src/lib/session.ts + src/lib/rbac.ts.

export { ID, Query };

export type Table =
  | "profiles"
  | "lesson_progress"
  | "review_items"
  | "placements"
  | "organizations"
  | "classes"
  | "assignments"
  | "submissions"
  | "consents"
  | "certificates"
  | "content_items"
  | "role_requests"
  | "subscriptions"
  | "vouchers"
  | "tickets"
  | "reports"
  | "notifications"
  | "activity_events"
  | "feedback_messages"
  | "notes"
  | "materials"
  | "data_requests"
  | "email_tokens"
  | "ai_logs"
  | "audit_logs";

export type Row<T> = T & Models.Row;

export const dbConfigured = () => Boolean(process.env.APPWRITE_API_KEY);

const tdb = () => createAdminClient().tablesDB;
const base = (tableId: Table) => ({ databaseId: appwriteConfig.databaseId, tableId });

export async function list<T>(table: Table, queries: string[] = []): Promise<Row<T>[]> {
  const res = await tdb().listRows({ ...base(table), queries });
  return res.rows as unknown as Row<T>[];
}

export async function listWithTotal<T>(table: Table, queries: string[] = []) {
  const res = await tdb().listRows({ ...base(table), queries });
  return { rows: res.rows as unknown as Row<T>[], total: res.total };
}

export async function count(table: Table, queries: string[] = []): Promise<number> {
  const res = await tdb().listRows({ ...base(table), queries: [...queries, Query.limit(1)] });
  return res.total;
}

export async function first<T>(table: Table, queries: string[]): Promise<Row<T> | null> {
  const rows = await list<T>(table, [...queries, Query.limit(1)]);
  return rows[0] ?? null;
}

export async function get<T>(table: Table, rowId: string): Promise<Row<T> | null> {
  try {
    return (await tdb().getRow({ ...base(table), rowId })) as unknown as Row<T>;
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 404) return null;
    throw error;
  }
}

export async function create<T extends object>(table: Table, data: T, rowId: string = ID.unique()): Promise<Row<T>> {
  return (await tdb().createRow({ ...base(table), rowId, data })) as unknown as Row<T>;
}

export async function update<T extends object>(table: Table, rowId: string, data: Partial<T>): Promise<Row<T>> {
  return (await tdb().updateRow({ ...base(table), rowId, data })) as unknown as Row<T>;
}

export async function remove(table: Table, rowId: string) {
  await tdb().deleteRow({ ...base(table), rowId });
}

// Swallows "database not configured / unreachable" so public pages still render.
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!dbConfigured()) return fallback;
  try {
    return await fn();
  } catch (error) {
    console.error("[db]", error instanceof Error ? error.message : error);
    return fallback;
  }
}

export async function audit(actorId: string, action: string, targetType?: string, targetId?: string, details?: unknown) {
  await safe(
    () =>
      create("audit_logs", {
        actorId,
        action,
        targetType: targetType ?? null,
        targetId: targetId ?? null,
        details: details === undefined ? null : JSON.stringify(details).slice(0, 4000),
      }),
    null,
  );
}

// Unread notification count, deduplicated per request (layout + shell).
export const unreadCount = cache((userId: string) =>
  safe(() => count("notifications", [Query.equal("userId", userId), Query.isNull("readAt")]), 0),
);

export async function notify(userId: string, kind: string, title: string, body?: string, href?: string) {
  await safe(() => create("notifications", { userId, kind, title, body: body ?? null, href: href ?? null }), null);
}
