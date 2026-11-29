"use server";

import { Account, AppwriteException, Client } from "node-appwrite";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { appwriteConfig } from "@/lib/appwrite/config";

export type ResetState = { error?: "missing" | "invalid" | "sent" | "server" } | null;

function safeLocale(value: FormDataEntryValue | null) {
  return routing.locales.includes(value as (typeof routing.locales)[number])
    ? (value as string)
    : routing.defaultLocale;
}

function publicAccount() {
  return new Account(
    new Client().setEndpoint(appwriteConfig.endpoint).setProject(appwriteConfig.projectId),
  );
}

async function origin() {
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

// Appwrite emails a recovery link that returns to /reset-password with userId and secret.
export async function requestPasswordReset(
  _prev: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const locale = safeLocale(formData.get("locale"));
  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) return { error: "missing" };

  try {
    await publicAccount().createRecovery(email, `${await origin()}/${locale}/reset-password`);
  } catch (error) {
    // Do not reveal whether an account exists for that address.
    if (error instanceof AppwriteException && error.code === 404) return { error: "sent" };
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

  try {
    await publicAccount().updateRecovery(userId, secret, password);
  } catch {
    return { error: "server" };
  }
  redirect(`/${locale}/login?reset=1`);
}
