import "server-only";
import { AppwriteException, Client, Account, TablesDB, Storage, Users } from "node-appwrite";
import { cookies } from "next/headers";
import { appwriteConfig } from "./config";

export const SESSION_COOKIE = "ile-session";

function baseClient() {
  return new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId);
}

// Acts as the signed-in user. Use for reads/writes the user is allowed to make.
export async function createSessionClient() {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!session) return null;
  const client = baseClient().setSession(session);
  return { account: new Account(client), tablesDB: new TablesDB(client) };
}

// Signs a user in with email and password. Appwrite masks the `secret` in the
// JSON body for non-browser clients and ships it in X-Fallback-Cookies instead
// (base64 JSON {id, secret}); X-Appwrite-Session accepts that blob as-is.
export async function createPasswordSession(email: string, password: string) {
  const response = await fetch(`${appwriteConfig.endpoint}/account/sessions/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-appwrite-project": appwriteConfig.projectId,
    },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });
  const data = (await response.json()) as {
    $id: string;
    userId: string;
    expire: string;
    secret: string;
    message?: string;
    type?: string;
  };
  if (!response.ok) {
    throw new AppwriteException(data.message ?? "Sign-in failed", response.status, data.type);
  }
  const fallback = response.headers.get("x-fallback-cookies");
  if (fallback) {
    try {
      const jar = JSON.parse(fallback) as Record<string, string>;
      const blob = jar[`a_session_${appwriteConfig.projectId}`] ?? Object.values(jar)[0];
      if (blob) data.secret = blob;
    } catch {
      // Keep the body secret if parsing fails.
    }
  }
  return data;
}

// Bypasses user permissions. Every caller must check the user and their role first.
export function createAdminClient() {
  const apiKey = process.env.APPWRITE_API_KEY;
  if (!apiKey) throw new Error("APPWRITE_API_KEY is not set");
  const client = baseClient().setKey(apiKey);
  return {
    account: new Account(client),
    tablesDB: new TablesDB(client),
    storage: new Storage(client),
    users: new Users(client),
  };
}
