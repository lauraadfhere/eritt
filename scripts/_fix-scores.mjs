import { Client, TablesDB, Query } from "node-appwrite";
import { readFileSync } from "node:fs";
const env = {};
for (const l of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  if (!l.includes("=") || l.trim().startsWith("#")) continue;
  const i = l.indexOf("="); env[l.slice(0,i).trim()] = l.slice(i+1).trim();
}
const db = new TablesDB(new Client().setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT).setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT_ID).setKey(env.APPWRITE_API_KEY));
const rows = await db.listRows("ile_main", "lesson_progress", [Query.greaterThan("score", 1), Query.limit(100)]);
for (const r of rows.rows) {
  await db.updateRow("ile_main", "lesson_progress", r.$id, { score: r.score / 100 });
  console.log("fixed", r.$id, r.score, "->", r.score / 100);
}
console.log("done,", rows.rows.length, "rows");
