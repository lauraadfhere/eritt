import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { create, first, update, Query, type Row } from "@/lib/db";

export type EmailTokenPurpose = "signup_confirm" | "password_reset" | "email_change";
export type EmailToken = {
  userId: string;
  email: string;
  tokenHash: string;
  purpose: EmailTokenPurpose;
  expiresAt: string;
  usedAt: string | null;
  meta: string | null;
};

const hash = (raw: string) => createHash("sha256").update(raw).digest("hex");
const TTL_MS: Record<EmailTokenPurpose, number> = {
  signup_confirm: 48 * 3600e3,
  password_reset: 3600e3,
  email_change: 3600e3,
};

// Issues a raw token — only its sha256 hash is stored, so the DB never holds
// a usable secret.
export async function createEmailToken(
  userId: string,
  email: string,
  purpose: EmailTokenPurpose,
  meta?: string,
): Promise<string> {
  const raw = randomBytes(32).toString("base64url");
  await create<EmailToken>("email_tokens", {
    userId,
    email,
    tokenHash: hash(raw),
    purpose,
    expiresAt: new Date(Date.now() + TTL_MS[purpose]).toISOString(),
    usedAt: null,
    meta: meta ?? null,
  });
  return raw;
}

// Single-use: returns the token row only if it matches the purpose, is unused
// and unexpired — then marks it consumed.
export async function consumeEmailToken(raw: string, purpose: EmailTokenPurpose): Promise<Row<EmailToken> | null> {
  if (!raw) return null;
  const row = await first<EmailToken>("email_tokens", [
    Query.equal("tokenHash", hash(raw)),
    Query.equal("purpose", purpose),
    Query.limit(1),
  ]);
  if (!row || row.usedAt || new Date(row.expiresAt).getTime() < Date.now()) return null;
  await update<EmailToken>("email_tokens", row.$id, { usedAt: new Date().toISOString() });
  return row;
}
