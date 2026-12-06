import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { getLesson } from "@/lib/library";
import { stripMd } from "@/components/learn/InlineMd";

const SUN = rgb(0.569, 0, 0.039);
const INK = rgb(0.078, 0.078, 0.078);
const MUTED = rgb(0.38, 0.38, 0.38);
const W = 595.28;
const H = 841.89;
const M = 50;

// Standard PDF fonts only cover WinAnsi; map common typography and drop
// anything else so generation never throws on unexpected glyphs.
const EXTRA = new Set("“”‘’–—…•€");
const clean = (s: string) =>
  stripMd(s)
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/[\u00a0\u202f]/g, " ")
    .split("")
    .filter((c) => c.charCodeAt(0) <= 0xff || EXTRA.has(c))
    .join("")
    .replace(/[ \t]+/g, " ")
    .trim();

// Lesson handout PDF: opens in the browser's PDF reader (inline) and can be
// downloaded with ?download=1. Vocabulary uses the French support column,
// which standard PDF fonts can render.
export async function GET(req: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) return new Response("Not found", { status: 404 });

  const pdf = await PDFDocument.create();
  pdf.setTitle(`${lesson.id} · ${clean(lesson.title)} — I Love English`);
  pdf.setAuthor("I Love English");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique);

  let page: PDFPage = pdf.addPage([W, H]);
  let y = H - M;
  let pageNo = 1;

  const footer = () => {
    page.drawText(`I Love English · ${lesson.id} · page ${pageNo}`, { x: M, y: 28, size: 8.5, font, color: MUTED });
  };
  const newPage = () => {
    footer();
    page = pdf.addPage([W, H]);
    pageNo += 1;
    y = H - M;
  };
  const ensure = (h: number) => {
    if (y - h < 60) newPage();
  };
  const wrap = (text: string, f: PDFFont, size: number, width: number) => {
    const lines: string[] = [];
    for (const para of clean(text).split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (f.widthOfTextAtSize(next, size) > width && line) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      lines.push(line);
    }
    return lines;
  };
  const para = (text: string, opts: { f?: PDFFont; size?: number; indent?: number; color?: ReturnType<typeof rgb>; gap?: number } = {}) => {
    const { f = font, size = 10.5, indent = 0, color = INK, gap = 4 } = opts;
    for (const line of wrap(text, f, size, W - 2 * M - indent)) {
      ensure(size + 4);
      page.drawText(line, { x: M + indent, y: y - size, size, font: f, color });
      y -= size + 4;
    }
    y -= gap;
  };
  const heading = (text: string) => {
    ensure(40);
    y -= 10;
    page.drawRectangle({ x: M, y: y - 18, width: 5, height: 18, color: SUN });
    page.drawText(clean(text), { x: M + 12, y: y - 14, size: 14, font: bold, color: INK });
    y -= 30;
  };

  // Header band
  page.drawRectangle({ x: 0, y: H - 130, width: W, height: 130, color: SUN });
  const WHITE = rgb(1, 1, 1);
  page.drawText("I LOVE ENGLISH · LESSON HANDOUT", { x: M, y: H - 42, size: 9, font: bold, color: WHITE });
  const titleLines = wrap(lesson.title, bold, 22, W - 2 * M);
  titleLines.slice(0, 2).forEach((l, i) => page.drawText(l, { x: M, y: H - 72 - i * 26, size: 22, font: bold, color: WHITE }));
  page.drawText(clean(`${lesson.id} · ${lesson.cefr} · ${lesson.duration} · ${lesson.track}`), { x: M, y: H - 118, size: 10, font, color: WHITE });
  y = H - 150;
  para(lesson.localContext, { f: italic, color: MUTED, size: 10.5 });

  heading("Objectives — I can…");
  lesson.objectives.forEach((o) => para(`•  ${o}`, { indent: 6, gap: 1 }));

  heading("Key words");
  const colW = (W - 2 * M) / 2;
  lesson.vocabulary.forEach((v, i) => {
    ensure(18);
    if (i % 2 === 0) page.drawRectangle({ x: M, y: y - 15, width: W - 2 * M, height: 17, color: rgb(0.96, 0.96, 0.96) });
    page.drawText(clean(v.en).slice(0, 60), { x: M + 6, y: y - 11, size: 10.5, font: bold, color: INK });
    page.drawText(clean(v.fr).slice(0, 60), { x: M + colW, y: y - 11, size: 10.5, font, color: MUTED });
    y -= 17;
  });
  y -= 6;

  if (lesson.dialogue.length) {
    heading("Dialogue");
    lesson.dialogue.forEach((d) => para(`${clean(d.speaker)}:  ${d.line}`, { gap: 1 }));
  }

  heading("Lesson steps");
  lesson.steps.forEach((s) => {
    para(`${s.n}. ${s.name}  (${s.duration})`, { f: bold, gap: 1 });
    para(s.body, { indent: 14, color: MUTED });
  });

  if (lesson.practice.length) {
    heading("Practice");
    lesson.practice.forEach((p, i) => {
      para(`${i + 1}. ${p.prompt}`, { gap: 2 });
      ensure(18);
      page.drawLine({ start: { x: M + 14, y: y - 8 }, end: { x: W - M, y: y - 8 }, thickness: 0.6, color: rgb(0.75, 0.75, 0.75) });
      y -= 18;
    });
  }

  newPage();
  heading("Answer key");
  lesson.practice.forEach((p, i) => para(`${i + 1}. ${p.answer}`, { gap: 1 }));
  if (lesson.exitCheck.length) {
    heading("Exit check — answers");
    lesson.exitCheck.forEach((p, i) => para(`${i + 1}. ${p.prompt}  ->  ${p.answer}`, { gap: 1 }));
  }
  footer();

  const bytes = await pdf.save();
  const download = new URL(req.url).searchParams.has("download");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${lesson.slug}-handout.pdf"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
