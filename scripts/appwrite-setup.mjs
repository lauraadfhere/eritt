#!/usr/bin/env node
// Creates (or completes) the Appwrite database, tables, columns and indexes
// defined in scripts/appwrite-schema.mjs. Safe to re-run: existing items are
// skipped, nothing is deleted. Never prints key values.
//
//   npm run appwrite:setup

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { Client, TablesDB, Storage, AppwriteException, Query, Permission, Role } from "node-appwrite";
import { tables } from "./appwrite-schema.mjs";

function loadEnv() {
  const env = {};
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    for (const raw of readFileSync(path, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const eq = line.indexOf("=");
      const key = line.slice(0, eq).trim();
      const value = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, "$2");
      if (!(key in env)) env[key] = value;
    }
  }
  return { ...env, ...process.env };
}

const env = loadEnv();
const endpoint = env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const projectId = env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const databaseId = env.APPWRITE_DATABASE_ID || "ile_main";
if (!endpoint || !projectId || !env.APPWRITE_API_KEY) {
  console.error("Set NEXT_PUBLIC_APPWRITE_ENDPOINT, NEXT_PUBLIC_APPWRITE_PROJECT_ID and APPWRITE_API_KEY in .env.local");
  process.exit(1);
}

const db = new TablesDB(new Client().setEndpoint(endpoint).setProject(projectId).setKey(env.APPWRITE_API_KEY));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const notFound = (e) => e instanceof AppwriteException && e.code === 404;

async function ensureDatabase() {
  try {
    await db.get({ databaseId });
    console.log(`database  ${databaseId} exists`);
  } catch (e) {
    if (!notFound(e)) throw e;
    await db.create({ databaseId, name: "I Love English" });
    console.log(`database  ${databaseId} created`);
  }
}

function createColumn(tableId, c) {
  const base = { databaseId, tableId, key: c.key, required: Boolean(c.required), array: Boolean(c.array) };
  const xdefault = c.default ?? undefined;
  switch (c.type) {
    case "varchar":
      return db.createVarcharColumn({ ...base, size: c.size, xdefault });
    case "text":
      return db.createTextColumn({ ...base, xdefault });
    case "longtext":
      return db.createLongtextColumn({ ...base, xdefault });
    case "integer":
      return db.createIntegerColumn({ ...base, xdefault });
    case "float":
      return db.createFloatColumn({ ...base, xdefault });
    case "boolean":
      return db.createBooleanColumn({ ...base, xdefault });
    case "datetime":
      return db.createDatetimeColumn({ ...base, xdefault });
    case "enum":
      return db.createEnumColumn({ ...base, elements: c.elements, xdefault });
    default:
      throw new Error(`Unknown column type ${c.type}`);
  }
}

async function waitForColumns(tableId) {
  for (let i = 0; i < 60; i += 1) {
    const { columns } = await db.listColumns({ databaseId, tableId, queries: [Query.limit(100)] });
    const failed = columns.filter((c) => c.status === "failed");
    if (failed.length) throw new Error(`${tableId}: columns failed: ${failed.map((c) => c.key).join(", ")}`);
    if (columns.every((c) => c.status === "available")) return;
    await sleep(1000);
  }
  throw new Error(`${tableId}: columns not ready after 60s`);
}

async function ensureTable(t) {
  try {
    await db.getTable({ databaseId, tableId: t.id });
  } catch (e) {
    if (!notFound(e)) throw e;
    // No client permissions and no row security: only the server API key can read or write.
    await db.createTable({ databaseId, tableId: t.id, name: t.name, permissions: [], rowSecurity: false });
    console.log(`table     ${t.id} created`);
  }

  const { columns } = await db.listColumns({ databaseId, tableId: t.id, queries: [Query.limit(100)] });
  const have = new Set(columns.map((c) => c.key));
  let added = 0;
  for (const c of t.columns) {
    if (have.has(c.key)) continue;
    await createColumn(t.id, c);
    added += 1;
  }
  if (added) await waitForColumns(t.id);

  const { indexes } = await db.listIndexes({ databaseId, tableId: t.id, queries: [Query.limit(100)] });
  const haveIdx = new Set(indexes.map((i) => i.key));
  let addedIdx = 0;
  for (const i of t.indexes) {
    if (haveIdx.has(i.key)) continue;
    await db.createIndex({ databaseId, tableId: t.id, key: i.key, type: i.type, columns: i.columns });
    addedIdx += 1;
  }
  console.log(`table     ${t.id.padEnd(16)} ${t.columns.length} columns (+${added}), ${t.indexes.length} indexes (+${addedIdx})`);
}

async function ensureAvatarsBucket() {
  const storage = new Storage(new Client().setEndpoint(endpoint).setProject(projectId).setKey(env.APPWRITE_API_KEY));
  try {
    await storage.getBucket({ bucketId: "avatars" });
    console.log("bucket    avatars exists");
  } catch (e) {
    if (!notFound(e)) throw e;
    await storage.createBucket({
      bucketId: "avatars",
      name: "Profile avatars",
      // Public read so avatar <img> tags work without signed URLs.
      permissions: [Permission.read(Role.any())],
      fileSecurity: false,
      maximumFileSize: 2 * 1024 * 1024,
      allowedFileExtensions: ["png", "jpg", "jpeg", "webp"],
    });
    console.log("bucket    avatars created");
  }
}

await ensureDatabase();
for (const t of tables) await ensureTable(t);
await ensureAvatarsBucket();
console.log(`\nDone: ${tables.length} tables in ${databaseId}.`);
