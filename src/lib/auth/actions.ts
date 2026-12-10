"use server";

import { AppwriteException, ID } from "@/lib/appwrite/sdk";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import {
  SESSION_COOKIE,
  createAdminClient,
  createPasswordSession,
  createSessionClient,
} from "@/lib/appwrite/server";
import { ACTIVE_PROFILE_COOKIE } from "@/lib/session";
import { ROLES, isRole } from "@/lib/rbac";
import type { AuthState } from "./types";

// Public sign-up offers only self-service roles; staff labels come from admins.
const SELF_SERVICE_LABELS = new Set(["learner", "parent"]);

function safeLocale(value: FormDataEntryValue | null) {
  return routing.locales.includes(value as (typeof routing.locales)[number])
    ? (value as string)
    : routing.defaultLocale;
}

function readFields(formData: FormData) {
  return {
    locale: safeLocale(formData.get("locale")),
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

async function storeSession(secret: string, expire: string) {
  (await cookies()).set(SESSION_COOKIE, secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expire),
  });
}

// Optional post-auth destination — only clean internal app paths, never the
// auth pages themselves (avoids loops and open redirects).
function safeNext(value: FormDataEntryValue | null): string | null {
  const s = String(value ?? "").trim();
  return /^\/(?!\/)[\w\-/]*$/.test(s) && !s.startsWith("/login") && !s.startsWith("/register") ? s : null;
}

// Picks the smartest landing spot: an explicit `next` path first, else the
// highest-privilege role's home (admin → /admin, teacher → /teach, …).
async function postLoginPath(userId: string, next: string | null): Promise<string> {
  if (next) return next;
  try {
    const account = await createAdminClient().users.get({ userId });
    const roles = (account.labels ?? []).filter(isRole);
    const primary = [...roles].sort((a, b) => Number(ROLES[b].staff) - Number(ROLES[a].staff))[0];
    return ROLES[primary ?? "learner"].home;
  } catch {
    return "/dashboard";
  }
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { locale, email, password } = readFields(formData);
  if (!email || !password) return { error: "missing" };

  let session;
  try {
    session = await createPasswordSession(email, password);
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 401) {
      return { error: "credentials" };
    }
    return { error: "server" };
  }

  const [, path] = await Promise.all([storeSession(session.secret, session.expire), postLoginPath(session.userId, safeNext(formData.get("next")))]);
  redirect(`/${locale}${path}`);
}

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { locale, name, email, password } = readFields(formData);
  if (!email || !password) return { error: "missing" };
  if (password.length < 8 || !email.includes("@")) return { error: "invalid" };
  const requestedRole = String(formData.get("role") ?? "learner");
  const role = SELF_SERVICE_LABELS.has(requestedRole) ? requestedRole : "learner";

  if (!process.env.APPWRITE_API_KEY) {
    // Server key missing: do not crash the action with a 500 on sign-up.
    console.error("[auth] APPWRITE_API_KEY is not set — sign-up cannot create users.");
    return { error: "server" };
  }

  const { users } = createAdminClient();
  try {
    const user = await users.create(
      ID.unique(),
      email,
      undefined,
      password,
      name || undefined,
    );
    await users.updateLabels(user.$id, [role]);
    // Confirmation email — fires when SMTP is configured; never blocks sign-up.
    try {
      const { createEmailToken } = await import("@/lib/email/verify");
      const { signupConfirmEmail } = await import("@/lib/email/templates");
      const { sendEmail } = await import("@/lib/email/send");
      const token = await createEmailToken(user.$id, email, "signup_confirm");
      const mail = signupConfirmEmail(email, name, token, locale);
      await sendEmail({ to: mail.to, subject: mail.subject, html: mail.html, text: mail.text });
    } catch (e) {
      console.error("[auth] confirmation email failed:", e);
    }
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 409) {
      return { error: "exists" };
    }
    return { error: "server" };
  }

  try {
    const session = await createPasswordSession(email, password);
    await storeSession(session.secret, session.expire);
  } catch {
    // The account exists; send the user to sign in.
    redirect(`/${locale}/login`);
  }
  redirect(`/${locale}${role === "parent" ? "/parent" : "/dashboard"}`);
}

export async function logoutAction(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const client = await createSessionClient();
  try {
    await client?.account.deleteSession({ sessionId: "current" });
  } catch {
    // The session may already be gone; clearing the cookie is enough.
  }
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(ACTIVE_PROFILE_COOKIE);
  redirect(`/${locale}`);
}
