import "server-only";
import { Client, Account, TablesDB, Storage, Users } from "node-appwrite";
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

// Signs a user in with email and password. Uses no API key, so Appwrite issues a user session.
export function createPasswordSession(email: string, password: string) {
  return new Account(baseClient()).createEmailPasswordSession(email, password);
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
