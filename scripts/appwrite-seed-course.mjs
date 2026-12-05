#!/usr/bin/env node
// Pushes the 10-unit English course (EXPNESION/english_course → src/content/course.json)
// into Appwrite `content_items` as published rows, so Content Studio, admin and
// the backend all carry the full curriculum. Idempotent: stable rowIds.
//
//   npm run appwrite:seed-course   (run `npm run course:build` first)

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { Client, TablesDB, Users, Query } from "node-appwrite";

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

const env = loadEnv();
const endpoint = env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const projectId = env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const databaseId = env.APPWRITE_DATABASE_ID || "ile_main";
if (!endpoint || !projectId || !env.APPWRITE_API_KEY) {
  console.error("Set NEXT_PUBLIC_APPWRITE_ENDPOINT, NEXT_PUBLIC_APPWRITE_PROJECT_ID and APPWRITE_API_KEY in .env.local");
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(env.APPWRITE_API_KEY);
const db = new TablesDB(client);
const usersApi = new Users(client);

const course = JSON.parse(readFileSync(resolve(process.cwd(), "src/content/course.json"), "utf8"));

async function userIdByEmail(email) {
  const found = await usersApi.list([Query.equal("email", [email]), Query.limit(1)]);
  return found.users[0]?.$id ?? null;
}

function vocabTable(unit) {
  if (!unit.vocabulary.length) return "";
  const rows = unit.vocabulary.map((v) => `| ${v.term} | ${v.meaning} |`).join("\n");
  return `| Word / Phrase | Meaning / Use |\n|---|---|\n${rows}`;
}

function unitBody(unit) {
  const parts = [
    `# UNIT ${unit.n} — ${unit.title}`,
    `**Level:** ${unit.cefr} · **Grammar:** ${unit.grammar} · **Speaking focus:** ${unit.speakingFocus}`,
    `## Learning Objectives\nBy the end of this unit you can:\n${unit.objectives.map((o) => `- ${o}`).join("\n")}`,
    unit.vocabulary.length ? `## Key Vocabulary\n${vocabTable(unit)}` : "",
    unit.grammarMd ? `## ${unit.grammarTitle ?? "Grammar Focus"}\n${unit.grammarMd}` : "",
    unit.expressions.length ? `## Useful Expressions\n${unit.expressions.map((e) => `- ${e}`).join("\n")}` : "",
    unit.tasksMd ? `## Tasks\n${unit.tasksMd}` : "",
    unit.miniProject ? `## Mini Project: "${unit.miniProject.title}"\n${unit.miniProject.body}` : "",
    unit.selfCheck.length ? `## Self-Check\n${unit.selfCheck.map((c) => `- [ ] ${c}`).join("\n")}` : "",
    unit.answerKeyMd ? `---\n# ANSWER KEY\n${unit.answerKeyMd}` : "",
  ];
  for (const kind of ["speaking", "listening", "reading", "games"]) {
    const c = unit.companions[kind];
    if (c) parts.push(`---\n# COMPANION — ${c.title}\n${c.md}`);
  }
  return parts.filter(Boolean).join("\n\n");
}

async function seed(table, rowId, data) {
  try {
    await db.upsertRow(databaseId, table, rowId, data);
    console.log(`  upserted ${table}/${rowId}`);
  } catch (e) {
    console.error(`  FAILED ${table}/${rowId}: ${e.message}`);
  }
}

const author = (await userIdByEmail("teacher@demo.eritt.co.uk")) ?? "demo-author";
const reviewer = (await userIdByEmail("admin@demo.eritt.co.uk")) ?? "demo-reviewer";
console.log(`author=${author} reviewer=${reviewer}`);

for (const unit of course.units) {
  await seed("content_items", `course-unit-${String(unit.n).padStart(2, "0")}`, {
    slug: unit.slug,
    title: `Unit ${unit.n} — ${unit.title}`,
    cefr: unit.cefr,
    track: "english-course",
    ageStages: ["teen", "adult", "senior"],
    skills: ["vocabulary", "grammar", "speaking", "listening", "reading", "writing"],
    localContext: "General English (course pack)",
    objectives: unit.objectives.slice(0, 6).map((o) => o.slice(0, 200)),
    body: unitBody(unit),
    status: "published",
    authorId: author,
    reviewerId: reviewer,
    reviewNotes: "Imported from EXPNESION/english_course pack",
    checklist: ["objectives", "vocab", "grammar", "tasks", "self-check", "companions"],
    version: 1,
    publishedAt: new Date().toISOString(),
  });
}
console.log(`done — ${course.units.length} course units in content_items`);
