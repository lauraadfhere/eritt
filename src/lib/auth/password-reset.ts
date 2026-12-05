"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { createAdminClient } from "@/lib/appwrite/server";
import { createEmailToken, consumeEmailToken } from "@/lib/email/verify";
import { Query } from "@/lib/db";

export type ResetState = { error?: "missing" | "invalid" | "sent" | "server" } | null;

function safeLocale(value: FormDataEntryValue | null) {
  return routing.locales.includes(value as (typeof routing.locales)[number])
    ? (value as string)
    : routing.defaultLocale;
}

async function origin() {
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

// Recovery links go out through our branded email template — the single-use
// token hash lives in email_tokens (1h TTL), and Appwrite's own mail is unused.
export async function requestPasswordReset(
  _prev: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const locale = safeLocale(formData.get("locale"));
  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) return { error: "missing" };

  try {
    const { users } = createAdminClient();
    const found = await users.list({ queries: [Query.equal("email", email), Query.limit(1)] });
    const user = found.users[0];
    // Do not reveal whether an account exists for that address.
    if (!user) return { error: "sent" };
    const token = await createEmailToken(user.$id, email, "password_reset");
    const { passwordResetEmail } = await import("@/lib/email/templates");
    const { sendEmail } = await import("@/lib/email/send");
    const mail = passwordResetEmail(
      email,
      `${await origin()}/${locale}/reset-password?userId=${encodeURIComponent(user.$id)}&secret=${encodeURIComponent(token)}`,
    );
    await sendEmail({ to: mail.to, subject: mail.subject, html: mail.html, text: mail.text });
  } catch {
    return { error: "server" };
  }
  return { error: "sent" };
}

export async function confirmPasswordReset(
  _prev: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const locale = safeLocale(formData.get("locale"));
  const userId = String(formData.get("userId") ?? "").trim();
  const secret = String(formData.get("secret") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!userId || !secret) return { error: "invalid" };
  if (password.length < 8 || password !== confirm) return { error: "invalid" };

  const row = await consumeEmailToken(secret, "password_reset");
  if (!row || row.userId !== userId) return { error: "invalid" };

  try {
    const { users } = createAdminClient();
    await users.updatePassword({ userId, password });
    await users.deleteSessions({ userId }).catch(() => undefined);
  } catch {
    return { error: "server" };
  }
  redirect(`/${locale}/login?reset=1`);
}
