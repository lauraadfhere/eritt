import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { certificateByCode } from "@/lib/learn/data";
import { paths } from "@/lib/library";
import { safe } from "@/lib/db";

const INK = rgb(0.078, 0.078, 0.078);
const SUN = rgb(0.569, 0, 0.039);
const MUTED = rgb(0.42, 0.42, 0.42);
const RED = rgb(0.78, 0.16, 0.16);

// Standard fonts are WinAnsi-only — strip characters they cannot encode so an
// Arabic or otherwise non-Latin holder name never breaks PDF generation.
function safeText(font: PDFFont, text: string, fallback: string): string {
  let out = "";
  for (const ch of text) {
    try {
      font.encodeText(ch);
      out += ch;
    } catch {
      out += " ";
    }
  }
  out = out.replace(/\s+/g, " ").trim();
  return out || fallback;
}

function centered(page: PDFPage, text: string, font: PDFFont, size: number, y: number, color = INK, width = 842) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (width - w) / 2, y, size, font, color });
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; code: string }> }) {
  const { locale, code } = await params;
  const cert = await safe(() => certificateByCode(decodeURIComponent(code)), null);
  if (!cert) return Response.json({ error: "not_found" }, { status: 404 });

  const doc = await PDFDocument.create();
  doc.setTitle(`I Love English — Certificate ${cert.code}`);
  doc.setProducer("I Love English / Eritt");
  doc.setCreationDate(new Date(cert.$createdAt));
  const helv = await doc.embedFont(StandardFonts.Helvetica);
  const helvB = await doc.embedFont(StandardFonts.HelveticaBold);
  const times = await doc.embedFont(StandardFonts.TimesRomanBold);

  const page = doc.addPage([842, 595]);
  const cx = 842 / 2;

  // Frame
  page.drawRectangle({ x: 20, y: 20, width: 802, height: 555, borderColor: INK, borderWidth: 2 });
  page.drawRectangle({ x: 26, y: 26, width: 790, height: 543, borderColor: INK, borderWidth: 0.75 });
  page.drawRectangle({ x: 20, y: 555, width: 802, height: 20, color: SUN });

  centered(page, "I LOVE ENGLISH", helvB, 14, 528);
  centered(page, "eritt.co.uk", helv, 9, 512, MUTED);
  page.drawLine({ start: { x: cx - 60, y: 500 }, end: { x: cx + 60, y: 500 }, thickness: 1.5, color: SUN });

  const title = cert.type === "verified_level" ? "VERIFIED LEVEL CERTIFICATE" : "CERTIFICATE OF COMPLETION";
  centered(page, title, times, 30, 450);

  centered(page, "This is to certify that", helv, 12, 412, MUTED);

  // Holder name — shrink to fit
  const name = safeText(times, cert.holderName, "Certificate holder");
  let nameSize = 36;
  while (nameSize > 16 && times.widthOfTextAtSize(name, nameSize) > 640) nameSize -= 2;
  centered(page, name, times, nameSize, 352);
  page.drawLine({ start: { x: cx - 160, y: 338 }, end: { x: cx + 160, y: 338 }, thickness: 4, color: SUN });

  const pathName = paths.find((p) => p.id === cert.pathId)?.name ?? "supervised assessment";
  const body =
    cert.type === "verified_level"
      ? `has been assessed at CEFR level ${cert.level} in a supervised test on the I Love English platform.`
      : `has successfully completed the ${safeText(helv, pathName, "learning")} path at CEFR level ${cert.level} on I Love English.`;
  centered(page, safeText(helv, body, "has completed the programme."), helv, 12, 300);
  if (cert.proctored) centered(page, "Issued following a proctored assessment.", helv, 10.5, 282, MUTED);

  // Meta row: issued · level · code
  const issued = new Date(cert.$createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const cols: [string, string][] = [
    ["ISSUED", issued],
    ["CEFR LEVEL", cert.level],
    ["VERIFICATION CODE", cert.code],
  ];
  cols.forEach(([label, value], i) => {
    const x = cx - 260 + i * 260;
    page.drawText(label, { x: x - helvB.widthOfTextAtSize(label, 8.5) / 2, y: 232, size: 8.5, font: helvB, color: MUTED });
    page.drawText(value, { x: x - helv.widthOfTextAtSize(value, 12) / 2, y: 212, size: 12, font: helv, color: INK });
  });

  page.drawLine({ start: { x: 90, y: 180 }, end: { x: 752, y: 180 }, thickness: 0.5, color: rgb(0.85, 0.85, 0.85) });
  centered(page, "Issued by Eritt — a platform-issued certificate, not an official government certificate.", helv, 9.5, 158, MUTED);
  centered(page, `Verify at eritt.co.uk/${locale}/certificates/verify/${cert.code}`, helvB, 10.5, 140);

  // Signature line
  page.drawLine({ start: { x: cx - 80, y: 96 }, end: { x: cx + 80, y: 96 }, thickness: 0.75, color: INK });
  centered(page, "Assessment team", helv, 9, 82, MUTED);

  if (cert.status === "revoked") {
    const stamp = "REVOKED";
    const size = 64;
    page.drawText(stamp, {
      x: cx - helvB.widthOfTextAtSize(stamp, size) / 2,
      y: 260,
      size,
      font: helvB,
      color: RED,
      opacity: 0.28,
      rotate: degrees(22),
    });
    centered(page, cert.revokedReason ? `Revoked: ${safeText(helv, cert.revokedReason, "")}` : "This certificate has been revoked.", helvB, 11, 64, RED);
  }

  const bytes = await doc.save();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="i-love-english-certificate-${cert.code}.pdf"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
