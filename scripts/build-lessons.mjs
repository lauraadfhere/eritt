#!/usr/bin/env node
// Parses the lesson library (EXPNESION/ls_p1.md + ls_p2.md) into
// src/content/lessons.json, the published lesson catalogue used by the app.
//
//   npm run lessons:build

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const source = ["EXPNESION/ls_p1.md", "EXPNESION/ls_p2.md"].map((f) => readFileSync(f, "utf8")).join("\n");
const clean = (s) => s.replace(/\[(R\d\d)\]\[R\d\d\]/g, "$1").replace(/\[([^\]]+)\]\[R\d\d\]/g, "$1").replace(/\[(R\d\d)\]/g, "$1").trim();
const slugify = (s) => s.toLowerCase().replace(/\*/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Index table: ID | Title | CEFR | Track | Main roles
const index = [...source.matchAll(/^\| (L\d\d) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)].map((m) => ({
  id: m[1],
  title: m[2].trim(),
  cefr: m[3].trim(),
  track: m[4].trim(),
  roles: m[5].split(",").map((r) => r.trim()),
}));

// Learning paths table
const paths = [...source.matchAll(/^\| \*\*([^*]+)\*\* \| ([^|]+) \| ([^|]+) \|$/gm)]
  .filter((m) => /L\d\d/.test(m[3]))
  .map((m) => ({ id: slugify(m[1]), name: m[1].trim(), audience: m[2].replace("⚠", "").trim(), lessons: m[3].match(/L\d\d/g) }));

function parseItems(text) {
  const body = text.replace(/\n/g, " ").trim();
  const parts = body.split(/(?:^|\s)(?=\d\.\s)/).map((p) => p.trim()).filter((p) => /^\d\.\s/.test(p));
  return parts.map((p) => {
    const item = p.replace(/^\d\.\s*/, "").trim();
    const arrow = item.lastIndexOf("→");
    if (arrow !== -1) {
      const answer = item.slice(arrow + 1).replace(/\*\*/g, "").trim();
      return { prompt: item.slice(0, arrow).trim(), answer };
    }
    const bold = [...item.matchAll(/\*\*([^*]+)\*\*/g)].pop();
    if (bold) {
      const prompt = item.replace(bold[0], "…").replace(/\s*✔.*$/, "").trim();
      return { prompt, answer: bold[1].trim() };
    }
    if (/✔/.test(item)) return { prompt: item.replace(/\s*✔.*$/, "").trim(), answer: "correct" };
    return { prompt: item, answer: "" };
  });
}

const blocks = source.split(/^### (?=L\d\d · )/m).slice(1);
const lessons = blocks.map((block) => {
  const [head, ...restLines] = block.split("\n");
  const [, id, title] = head.match(/^(L\d\d) · (.+)$/);
  const text = restLines.join("\n").split(/^---\s*$/m)[0];

  const meta = {};
  for (const m of text.matchAll(/^\| \*\*([^*]+)\*\* \| (.+) \|$/gm)) meta[m[1].trim()] = m[2].replace(/\*\*/g, "").trim();
  const [cefrPart, agePart = ""] = (meta["Level / Age stage"] ?? "").split("·").map((s) => s.trim());
  const [trackPart, modePart = ""] = (meta["Track / Mode fit"] ?? "").split("·").map((s) => s.trim());

  const section = (label) => {
    const re = new RegExp(`^\\*\\*${label}[^*]*\\*\\*\\s*\\n([\\s\\S]*?)(?=^\\*\\*[^*]+\\*\\*|$(?![\\s\\S]))`, "m");
    return text.match(re)?.[1] ?? "";
  };

  const roleMap = [...section("Role map").matchAll(/^- \*\*([^*]+):\*\*\s*(.+)$/gm)].map((m) => ({ label: m[1], text: clean(m[2]) }));
  const objectives = [...section("Can-do objectives").matchAll(/^\d\.\s+(.+)$/gm)].map((m) => m[1].trim());
  const vocabRows = [...section("Key vocabulary").matchAll(/^\| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)].filter((m) => !/^-+$/.test(m[1].trim()));
  const vocabHeader = vocabRows.shift()?.slice(1, 4).map((c) => c.trim()) ?? ["EN", "AR", "FR"];
  const vocabulary = vocabRows.map((m) => ({ en: m[1].trim(), ar: m[2].trim(), fr: m[3].trim() }));

  // Steps 1–8: "**N · Name (x min)** — inline text" followed by optional lines.
  const stepRe = /^\*\*(\d) · ([^*(—]+?)\s*(?:\(([^)]*)\))?\s*(?:—\s*([^*]+?))?\*\*\s*(?:\*\(([^)]*)\)\*)?\s*(?:—\s*)?(.*)$/gm;
  const marks = [...text.matchAll(stepRe)];
  const steps = marks.map((m, i) => {
    const start = m.index + m[0].length;
    const nextStep = marks[i + 1]?.index;
    let end = nextStep ?? text.length;
    if (nextStep === undefined) {
      const after = text.slice(start).search(/^\*\*(?!\d · )[^*]+\*\*/m);
      if (after !== -1) end = start + after;
    }
    const body = [m[6], text.slice(start, end)].join("\n").trim();
    return { n: Number(m[1]), name: m[2].trim(), duration: m[3]?.trim() ?? "", note: (m[4] ?? m[5] ?? "").trim(), body: clean(body) };
  });

  const input = steps.find((s) => s.n === 2)?.body ?? "";
  const dialogue = [...input.matchAll(/^>\s*\*\*([^*:]+):\*\*\s*(.+)$/gm)].map((m) => ({ speaker: m[1].trim(), line: m[2].trim() }));
  const practice = parseItems(steps.find((s) => s.n === 4)?.body ?? "");
  const exitCheck = parseItems(steps.find((s) => s.n === 8)?.body ?? "");

  // Notes after step 8: "**Label** — text" or "**Label**\n- list".
  const lastStepEnd = marks.length ? text.indexOf("\n", marks[marks.length - 1].index) : 0;
  const tail = text.slice(lastStepEnd);
  const noteMarks = [...tail.matchAll(/^\*\*([^*]+?)\*\*\s*(?:—\s*)?(.*)$/gm)].filter((m) => !/^\d · /.test(m[1]));
  const notes = noteMarks
    .map((m, i) => {
      const start = m.index + m[0].length;
      const end = noteMarks[i + 1]?.index ?? tail.length;
      return { label: m[1].trim(), body: clean([m[2], tail.slice(start, end)].join("\n")) };
    })
    .filter((n) => n.body && !/^\d\.|^→/.test(n.label));

  const entry = index.find((e) => e.id === id);
  return {
    id,
    slug: `${id.toLowerCase()}-${slugify(title)}`,
    title,
    cefr: entry?.cefr ?? cefrPart,
    level: cefrPart.replace(/–.*/, ""),
    ageStages: agePart.split(",").map((s) => s.trim()).filter(Boolean),
    track: entry?.track ?? trackPart,
    modes: modePart.split(",").map((s) => s.trim()).filter(Boolean),
    duration: meta["Duration"] ?? "",
    minutes: Number((meta["Duration"] ?? "").match(/\d+/)?.[0] ?? 0),
    localContext: meta["Local context"] ?? "",
    curriculum: meta["Curriculum tag"] ?? "",
    activities: meta["Activities"] ?? "",
    roles: entry?.roles ?? [],
    roleMap,
    objectives,
    vocabHeader,
    vocabulary,
    steps,
    dialogue,
    practice,
    exitCheck,
    notes,
  };
});

const published = new Set(lessons.map((l) => l.id));
const catalogue = {
  generatedFrom: "EXPNESION/ls_p1.md, EXPNESION/ls_p2.md",
  paths,
  index: index.map((e) => ({ ...e, slug: lessons.find((l) => l.id === e.id)?.slug ?? null, available: published.has(e.id) })),
  lessons,
};

mkdirSync("src/content", { recursive: true });
writeFileSync("src/content/lessons.json", JSON.stringify(catalogue, null, 1) + "\n");
console.log(`${lessons.length} lessons, ${paths.length} paths, ${index.length} index entries → src/content/lessons.json`);
for (const l of lessons) {
  const issues = [];
  if (l.steps.length !== 8) issues.push(`${l.steps.length} steps`);
  if (!l.vocabulary.length) issues.push("no vocab");
  if (!l.exitCheck.length) issues.push("no exit check");
  if (!l.objectives.length) issues.push("no objectives");
  if (issues.length) console.log(`  ${l.id}: ${issues.join(", ")}`);
}
