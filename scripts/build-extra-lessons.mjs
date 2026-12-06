#!/usr/bin/env node
// Expands the compact lesson specs in scripts/lessons-extra/*.mjs into the
// full Lesson shape and writes src/content/lessons-extra.json, which
// src/lib/library.ts merges with the main catalogue.
//
//   npm run lessons:extra

import { writeFileSync } from "node:fs";
import part1 from "./lessons-extra/part1.mjs";
import part2 from "./lessons-extra/part2.mjs";
import part3 from "./lessons-extra/part3.mjs";
import part4 from "./lessons-extra/part4.mjs";

const slugify = (s) => s.toLowerCase().replace(/\*/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const split = (min, parts) => parts.map((p) => `${Math.max(1, Math.round((min * p) / 100))} min`);

function expand(s) {
  const d = split(s.minutes, [10, 15, 15, 15, 15, 10, 10, 10]);
  const input = s.dialogue.map(([who, line]) => `> **${who}:** ${line}`).join("\n");
  return {
    id: s.id,
    slug: slugify(`${s.id} ${s.title}`),
    title: s.title,
    cefr: s.cefr,
    level: s.cefr,
    ageStages: s.ageStages,
    track: s.track,
    modes: s.modes,
    duration: `${s.minutes} min`,
    minutes: s.minutes,
    localContext: s.localContext,
    curriculum: "",
    activities: "",
    roles: s.roles,
    roleMap: [{ label: "Learners", text: s.roles.join(", ") }],
    objectives: s.objectives,
    vocabHeader: ["EN", "AR", "FR"],
    vocabulary: s.vocab.map(([en, ar, fr]) => ({ en, ar, fr })),
    steps: [
      { n: 1, name: "Warm-up", duration: d[0], note: "", body: s.warmup },
      { n: 2, name: "Input", duration: d[1], note: "Listen first, then read along.", body: input },
      { n: 3, name: "Vocabulary", duration: d[2], note: "", body: s.vocab.map(([en, ar, fr]) => `**${en}** — ${ar} / ${fr}`).join(" · ") },
      { n: 4, name: "Language focus", duration: d[3], note: "", body: s.grammar },
      { n: 5, name: "Controlled practice", duration: d[4], note: "", body: s.controlled },
      { n: 6, name: "Output", duration: d[5], note: "Send it to your teacher for feedback.", body: s.output },
      { n: 7, name: "Speaking", duration: d[6], note: "", body: s.speaking },
      { n: 8, name: "Exit check", duration: d[7], note: "", body: "Answer the exit check to complete the lesson and add the new words to your review." },
    ],
    dialogue: s.dialogue.map(([speaker, line]) => ({ speaker, line })),
    practice: s.practice.map(([prompt, answer]) => ({ prompt, answer })),
    exitCheck: s.exit.map(([prompt, answer]) => ({ prompt, answer })),
    notes: [{ label: "Support tips", body: s.tip }],
  };
}

const specs = [...part1, ...part2, ...part3, ...part4];
const ids = new Set();
for (const s of specs) {
  if (ids.has(s.id)) throw new Error(`Duplicate lesson id ${s.id}`);
  ids.add(s.id);
  if (s.exit.length < 3 || s.vocab.length < 6) throw new Error(`${s.id}: needs ≥3 exit items and ≥6 words`);
}

const lessons = specs.map(expand);
const paths = [
  { id: "kids-and-explorers", name: "Kids and Explorers", audience: "Children 5–12 with a parent", lessons: ["L31", "L32", "L35", "L03"] },
  { id: "travel-and-daily-life", name: "Travel and Daily Life", audience: "Adults, seniors, travellers", lessons: ["L35", "L33", "L34", "L36"] },
  { id: "upper-level-b2", name: "Upper Level B2", audience: "University, career, BAC+", lessons: ["L37", "L38", "L27", "L30"] },
];
writeFileSync("src/content/lessons-extra.json", JSON.stringify({ lessons, paths }, null, 1) + "\n");
console.log(`${lessons.length} extra lessons, ${paths.length} paths → src/content/lessons-extra.json`);
