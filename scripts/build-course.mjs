// Parse EXPNESION/english_course/*.md into src/content/course.json
// Usage: node scripts/build-course.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const SRC = join(process.cwd(), "EXPNESION", "english_course");
const OUT = join(process.cwd(), "src", "content", "course.json");

const FILES = {
  core: "01_English_Lessons_and_Tasks.md",
  speaking: "02_Oral_Speaking_Activities.md",
  listening: "03_Listening_and_Pronunciation_Activities.md",
  reading: "04_Reading_and_Writing_Activities.md",
  games: "05_Vocabulary_Games_and_Group_Activities.md",
};

const read = (f) => readFileSync(join(SRC, f), "utf8").replace(/\r\n/g, "\n");

const slugify = (t) =>
  t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Split markdown into { intro, units: {n: {title, md}}, tail } on "# UNIT N — Title"
function splitUnits(md) {
  const re = /^# UNIT (\d+)\s*[—–-]\s*(.+)$/gm;
  const marks = [...md.matchAll(re)];
  const units = {};
  for (let i = 0; i < marks.length; i++) {
    const n = Number(marks[i][1]);
    const title = marks[i][2].trim();
    const start = marks[i].index + marks[i][0].length;
    const end = i + 1 < marks.length ? marks[i + 1].index : md.length;
    units[n] = { title, md: md.slice(start, end) };
  }
  const intro = marks.length ? md.slice(0, marks[0].index) : md;
  return { intro, units };
}

// Split a unit body on "## Section" headers → ordered [{name, md}]
function sections(md) {
  const re = /^## (.+)$/gm;
  const marks = [...md.matchAll(re)];
  return marks.map((m, i) => ({
    name: m[1].trim(),
    md: md.slice(m.index + m[0].length, i + 1 < marks.length ? marks[i + 1].index : md.length).trim(),
  }));
}

const bullets = (md) =>
  md.split("\n").map((l) => l.trim()).filter((l) => /^[-*] /.test(l))
    .map((l) => l.replace(/^[-*] /, "").replace(/^- \[ \]\s*/, "").trim());

const checklist = (md) =>
  md.split("\n").map((l) => l.trim()).filter((l) => /^- \[ \]/.test(l))
    .map((l) => l.replace(/^- \[ \]\s*/, "").trim());

// Parse a markdown table's data rows → [{a,b}] skipping the separator row
function tableRows(md) {
  return md.split("\n").map((l) => l.trim())
    .filter((l) => l.startsWith("|") && l.endsWith("|"))
    .map((l) => l.slice(1, -1).split("|").map((c) => c.trim()))
    .filter((cells) => cells.length >= 2 && !/^[-:\s|]+$/.test(cells.join("")))
    .slice(1) // drop header row
    .map(([term, meaning]) => ({ term, meaning }));
}

// Vocab appears as a table OR grouped lines "**Category:** word, word, …"
function vocabItems(md) {
  const rows = tableRows(md);
  if (rows.length) return rows;
  const out = [];
  for (const line of md.split("\n")) {
    const m = line.trim().match(/^\*\*(.+?):\*\*\s*(.+)$/);
    if (!m) continue;
    const group = m[1].replace(/:$/, "").trim();
    for (const term of m[2].split(",")) {
      const t = term.trim();
      if (t) out.push({ term: t, meaning: group });
    }
  }
  return out;
}

// ---------- core file ----------
const core = read(FILES.core);
const { intro: coreIntro, units: coreUnits } = splitUnits(core);

// answer key lives after "# ANSWER KEY" inside unit 10's slice — re-split it out
const answerKeySplit = core.split(/^# ANSWER KEY/m);
const answerKeyMd = answerKeySplit.length > 1 ? answerKeySplit[1] : "";
// trim unit 10 body at the answer-key boundary
for (const n of Object.keys(coreUnits)) {
  const idx = coreUnits[n].md.search(/^# ANSWER KEY/m);
  if (idx >= 0) coreUnits[n].md = coreUnits[n].md.slice(0, idx);
}

// per-unit answer key sections: "## Unit N" + "## Final Review Test"
const keySections = sections(answerKeyMd);
const keyByUnit = {};
let finalReviewMd = "";
for (const s of keySections) {
  const m = s.name.match(/^Unit (\d+)/);
  if (m) keyByUnit[Number(m[1])] = `## ${s.name}\n\n${s.md}`;
  else if (/final review/i.test(s.name)) finalReviewMd = `## ${s.name}\n\n${s.md}`;
}

// index table (Unit | Theme | Grammar | Speaking Focus)
const indexTable = {};
const idxMatch = coreIntro.match(/\| *Unit *\| *Theme *\| *Grammar *\| *Speaking.*?\n((?:\|.*\n)+)/);
if (idxMatch) {
  for (const line of idxMatch[1].trim().split("\n")) {
    const cells = line.slice(1, -1).split("|").map((c) => c.trim());
    if (/^\d+$/.test(cells[0])) {
      indexTable[Number(cells[0])] = { grammar: cells[2], speakingFocus: cells[3] };
    }
  }
}

// ---------- companion files ----------
const companions = {};
for (const key of ["speaking", "listening", "reading", "games"]) {
  const { intro, units } = splitUnits(read(FILES[key]));
  companions[key] = {
    guideMd: intro.trim(),
    units: Object.fromEntries(
      Object.entries(units).map(([n, u]) => [n, { title: u.title, md: u.md.trim() }]),
    ),
  };
}

// ---------- assemble ----------
const cefrFor = (n) => (n <= 5 ? "A1" : "A2");
const units = [];
for (let n = 1; n <= 10; n++) {
  const u = coreUnits[n];
  if (!u) throw new Error(`Unit ${n} missing in core file`);
  const secs = sections(u.md);
  const find = (re) => secs.find((s) => re.test(s.name));
  const objectives = find(/learning objectives/i);
  const vocab = find(/key vocabulary/i);
  const grammar = find(/grammar focus/i);
  const expr = find(/useful expressions/i);
  const tasks = find(/^tasks/i);
  const project = find(/mini project/i);
  const selfCheck = find(/self-check/i);

  units.push({
    n,
    slug: `unit-${String(n).padStart(2, "0")}-${slugify(u.title)}`,
    title: u.title,
    cefr: cefrFor(n),
    grammar: indexTable[n]?.grammar ?? "",
    speakingFocus: indexTable[n]?.speakingFocus ?? "",
    objectives: objectives ? bullets(objectives.md) : [],
    vocabulary: vocab ? vocabItems(vocab.md) : [],
    grammarTitle: grammar ? grammar.name.replace(/^Grammar Focus:?\s*/, "").replace(/[*_~]/g, "").trim() || "Grammar focus" : null,
    grammarMd: grammar?.md ?? "",
    expressions: expr ? bullets(expr.md) : [],
    tasksMd: tasks?.md ?? "",
    miniProject: project
      ? { title: project.name.replace(/^Mini Project:?\s*/, "").replace(/^"|"$/g, "").trim(), body: project.md }
      : null,
    selfCheck: selfCheck ? checklist(selfCheck.md) : [],
    answerKeyMd: keyByUnit[n] ?? null,
    companions: Object.fromEntries(
      ["speaking", "listening", "reading", "games"].map((k) => [k, companions[k].units[n] ?? null]),
    ),
  });
}

const course = {
  title: "English Course — Lessons and Tasks",
  level: "Beginner to Pre-Intermediate (A1–A2+)",
  unitCount: units.length,
  howToUseMd: coreIntro.split(/-{3,}/)[1]?.trim() ?? "",
  finalReviewMd: finalReviewMd || null,
  units,
};

mkdirSync(join(process.cwd(), "src", "content"), { recursive: true });
writeFileSync(OUT, JSON.stringify(course, null, 2) + "\n");
console.log(`wrote ${OUT}`);
console.log(`${units.length} units:`);
for (const u of units) {
  console.log(
    `  ${u.slug}  [${u.cefr}]  vocab=${u.vocabulary.length} tasks=${u.tasksMd.length}ch ` +
    `expr=${u.expressions.length} companions=${Object.values(u.companions).filter(Boolean).length} key=${!!u.answerKeyMd}`,
  );
}
