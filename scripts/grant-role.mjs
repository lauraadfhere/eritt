#!/usr/bin/env node
// Grants (or revokes) a platform role on an existing Appwrite account by email.
// Roles come from src/lib/rbac.ts — staff labels are what the session reads.
//
//   node scripts/grant-role.mjs <email> <role>
//   node scripts/grant-role.mjs admin@example.com admin
//   node scripts/grant-role.mjs admin@example.com --revoke admin

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { Client, TablesDB, Users, Query, AppwriteException } from "node-appwrite";

const ROLES = [
  "learner", "child", "parent", "teacher", "tutor", "mentor", "author", "reviewer",
  "editor", "translator", "moderator", "support", "finance", "assessor",
  "org_admin", "data_officer", "admin", "superadmin",
];

function loadEnv() {
  const env = {};
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    for (const raw of readFileSync(path, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const eq = line.indexOf("=");
      env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, "$2");
    }
  }
  return { ...env, ...process.env };
}

const [email, role, extra] = process.argv.slice(2);
const revoke = role === "--revoke" ? extra : role && extra === "--revoke" ? role : null;
const targetRole = revoke ?? role;

if (!email || !email.includes("@") || !targetRole || !ROLES.includes(targetRole)) {
  console.error("Usage: node scripts/grant-role.mjs <email> <role> [--revoke <role>]");
  console.error("Roles:", ROLES.join(", "));
  process.exit(1);
}

const env = loadEnv();
const endpoint = env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const projectId = env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const databaseId = env.APPWRITE_DATABASE_ID || "ile_main";
if (!endpoint || !projectId || !env.APPWRITE_API_KEY) {
  console.error("Set NEXT_PUBLIC_APPWRITE_ENDPOINT, NEXT_PUBLIC_APPWRITE_PROJECT_ID and APPWRITE_API_KEY in .env.local");
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(env.APPWRITE_API_KEY);
const usersApi = new Users(client);
const db = new TablesDB(client);

const found = await usersApi.list([Query.equal("email", [email]), Query.limit(1)]).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
const user = found.users[0];
if (!user) {
  console.error(`No user found with email ${email}`);
  process.exit(1);
}

const labels = new Set(user.labels);
if (revoke) labels.delete(targetRole);
else labels.add(targetRole);
await usersApi.updateLabels(user.$id, [...labels]);
console.log(`${revoke ? "Revoked" : "Granted"} ${targetRole} ${revoke ? "from" : "to"} ${email} — labels: ${[...labels].join(", ") || "(none)"}`);

// Keep the profile's activeRole hint in sync when granting.
if (!revoke) {
  try {
    await db.updateRow(databaseId, "profiles", user.$id, { activeRole: targetRole });
  } catch (e) {
    if (!(e instanceof AppwriteException && e.code === 404)) throw e;
    // No profile yet — it is created on first sign-in; labels already carry the role.
  }
}
