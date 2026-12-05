#!/usr/bin/env node
/**
 * Read-only Appwrite health check for this project.
 *
 *   node scripts/appwrite-check.mjs
 *
 * It reads .env.local (or .env), then verifies, in order:
 *   1. the endpoint answers,
 *   2. the project ID exists on that endpoint,
 *   3. a server API key is configured and accepted,
 *   4. the configured database exists and which collections it holds.
 *
 * Nothing is created or changed. It never prints key values.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv() {
  const env = {};
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      let value = line.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in env)) env[key] = value;
    }
  }
  return env;
}

const env = { ...loadEnv(), ...process.env };
const endpoint = (env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1").replace(/\/$/, "");
const projectId = env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "";
const databaseId = env.APPWRITE_DATABASE_ID || "";
const apiKey = env.APPWRITE_API_KEY || "";

const results = [];
const pass = (label, detail) => results.push({ ok: true, label, detail });
const fail = (label, detail, hint) => results.push({ ok: false, label, detail, hint });

async function request(path, { key } = {}) {
  const headers = { "X-Appwrite-Project": projectId };
  if (key) headers["X-Appwrite-Key"] = key;
  const response = await fetch(`${endpoint}${path}`, { headers });
  let body = null;
  try {
    body = await response.json();
  } catch {
    /* non-JSON body */
  }
  return { status: response.status, body };
}

async function main() {
  console.log(`Appwrite check · ${endpoint} · project ${projectId || "(missing)"}\n`);

  if (!projectId) {
    fail("Project ID", "NEXT_PUBLIC_APPWRITE_PROJECT_ID is empty", "Set it in .env.local");
    return;
  }

  // 1. Endpoint reachable
  try {
    const health = await request("/health/version");
    if (health.status === 200) pass("Endpoint", `reachable, server ${health.body?.version ?? "unknown"}`);
    else fail("Endpoint", `answered ${health.status}`);
  } catch (error) {
    fail("Endpoint", `unreachable: ${error.message}`, "Check NEXT_PUBLIC_APPWRITE_ENDPOINT and your connection");
  }

  // 2. Project exists (404 project_not_found vs 401 missing scopes)
  try {
    const account = await request("/account");
    if (account.status === 404) {
      fail("Project", `project ${projectId} not found on this endpoint`, "Check NEXT_PUBLIC_APPWRITE_PROJECT_ID");
    } else if (account.status === 401 || account.status === 200) {
      pass("Project", "exists (anonymous access rejected as expected)");
    } else {
      fail("Project", `unexpected ${account.status}`);
    }
  } catch (error) {
    fail("Project", `request failed: ${error.message}`);
  }

  // 3. Server key
  if (!apiKey) {
    fail(
      "Server API key",
      "APPWRITE_API_KEY is empty — sign-up, admin lookups and database reads cannot work",
      "Create a key in Appwrite Console → Overview → Integrations → API keys with scopes: users.read, users.write, databases.read, databases.write. Paste it into APPWRITE_API_KEY in .env.local, then restart the dev server.",
    );
  } else {
    try {
      const users = await request("/users?limit=1", { key: apiKey });
      if (users.status === 200) {
        pass("Server API key", `accepted, ${users.body?.total ?? 0} user(s) in project`);
      } else if (users.status === 401) {
        fail("Server API key", "rejected — wrong key or missing users.read scope");
      } else {
        fail("Server API key", `answered ${users.status}: ${users.body?.message ?? "unknown error"}`);
      }
    } catch (error) {
      fail("Server API key", `request failed: ${error.message}`);
    }
  }

  // 4. Database + collections
  if (!databaseId) {
    fail("Database", "APPWRITE_DATABASE_ID is empty", "Set it in .env.local");
  } else if (!apiKey) {
    results.push({ ok: false, label: "Database", detail: `skipped: needs the server key (expected id "${databaseId}")` });
  } else {
    try {
      const db = await request(`/databases/${databaseId}`, { key: apiKey });
      if (db.status === 404) {
        fail("Database", `database "${databaseId}" does not exist yet`, "Create it in the Appwrite Console, or run the setup script once it is added");
      } else if (db.status === 200) {
        pass("Database", `"${db.body?.name ?? databaseId}" found`);
        const collections = await request(`/databases/${databaseId}/collections?limit=25`, { key: apiKey });
        if (collections.status === 200) {
          const names = (collections.body?.collections ?? []).map((c) => c.$id);
          pass("Collections", names.length ? names.join(", ") : "none yet");
        }
      } else {
        fail("Database", `answered ${db.status}: ${db.body?.message ?? "unknown error"}`);
      }
    } catch (error) {
      fail("Database", `request failed: ${error.message}`);
    }
  }

  console.log("");
  for (const r of results) {
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.label.padEnd(15)} ${r.detail ?? ""}`);
    if (r.hint) console.log(`      → ${r.hint}`);
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${failed === 0 ? "All checks passed." : `${failed} check(s) failed.`}`);
  process.exitCode = failed === 0 ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
