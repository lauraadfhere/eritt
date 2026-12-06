import { dictionary, DICT_LEVELS } from "@/lib/dictionary";

const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;

// Downloadable vocabulary list per level (CSV with a UTF-8 BOM so Excel and
// phone spreadsheet apps show Arabic correctly). `all` exports everything.
export async function GET(_req: Request, { params }: { params: Promise<{ level: string }> }) {
  const { level } = await params;
  const lvl = level.toUpperCase();
  if (lvl !== "ALL" && !DICT_LEVELS.includes(lvl)) return new Response("Not found", { status: 404 });
  const rows = dictionary.filter((d) => lvl === "ALL" || d.level === lvl);
  const csv = ["English,العربية,Français,Level,Lesson", ...rows.map((d) => [d.en, d.ar, d.fr, d.level, d.lessonTitle].map(cell).join(","))].join("\r\n");
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="i-love-english-words-${lvl.toLowerCase()}.csv"`,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
