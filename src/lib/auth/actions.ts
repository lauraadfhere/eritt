"use server";

import { AppwriteException, ID } from "node-appwrite";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import {
  SESSION_COOKIE,
  createAdminClient,
  createPasswordSession,
} from "@/lib/appwrite/server";
import type { AuthState } from "./types";

// Public sign-up always creates a learner. Staff labels are granted only by admins.
const LEARNER_LABEL = "learner";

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

  await storeSession(session.secret, session.expire);
  redirect(`/${locale}`);
}

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { locale, name, email, password } = readFields(formData);
  if (!email || !password) return { error: "missing" };
  if (password.length < 8 || !email.includes("@")) return { error: "invalid" };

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
    await users.updateLabels(user.$id, [LEARNER_LABEL]);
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
  redirect(`/${locale}`);
}
