import "server-only";
// Platform mail. Two transports, chosen from env:
//
// 1. OquMail HTTPS API (preferred — works on Cloudflare Workers, port 443):
//   OQUMAIL_API_KEY   API key (Bearer). The key's mailbox is the sender
//                     (noreply@eritt.co.uk); `fromName` sets the display name.
//   EMAIL_FROM_NAME   optional display name — default "I Love English"
//
// 2. SMTP fallback (local/dev or other providers):
//   SMTP_HOST / SMTP_PORT (587) / SMTP_SECURE / SMTP_USER / SMTP_PASS / SMTP_FROM
//
//   EMAIL_DEV_TO      optional: reroute every message to this inbox while testing
//
// With neither configured, sendEmail() logs and resolves { sent:false } so
// the app stays fully functional in development.

export type SendResult = { sent: boolean; reason?: string };

const OQUMAIL_ENDPOINT = "https://api.oqumail.com/api/v1/emails";

export const emailConfigured = () => Boolean(process.env.OQUMAIL_API_KEY || process.env.SMTP_HOST);

async function sendViaApi(to: string, subject: string, html: string, text: string): Promise<SendResult> {
  const res = await fetch(OQUMAIL_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OQUMAIL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ to: [to], subject, html, text, fromName: process.env.EMAIL_FROM_NAME || "I Love English" }),
    signal: AbortSignal.timeout(15_000),
  });
  if (res.ok) return { sent: true };
  const detail = (await res.text().catch(() => "")).slice(0, 300);
  console.error(`[email] OquMail API ${res.status} "${subject}" → ${to}: ${detail}`);
  // 429/403: rate limited or temporarily blocked — callers may retry later.
  return { sent: false, reason: res.status === 429 || res.status === 403 ? "retry" : "error" };
}

async function sendViaSmtp(to: string, subject: string, html: string, text: string): Promise<SendResult> {
  const nodemailer = (await import("nodemailer")).default;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    requireTLS: port !== 465,
    connectionTimeout: 15_000,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transporter.sendMail({ from: process.env.SMTP_FROM ?? "I Love English <noreply@eritt.co.uk>", to, subject, html, text });
  return { sent: true };
}

export async function sendEmail({ to, subject, html, text }: { to: string; subject: string; html: string; text: string }): Promise<SendResult> {
  const recipient = process.env.EMAIL_DEV_TO || to;
  if (!emailConfigured()) {
    console.warn(`[email] not configured — skipped "${subject}" → ${recipient}`);
    return { sent: false, reason: "unconfigured" };
  }
  try {
    if (process.env.OQUMAIL_API_KEY) {
      const api = await sendViaApi(recipient, subject, html, text);
      if (api.sent || !process.env.SMTP_HOST) return api;
    }
    return await sendViaSmtp(recipient, subject, html, text);
  } catch (error) {
    console.error(`[email] send failed "${subject}" → ${recipient}:`, error);
    return { sent: false, reason: "error" };
  }
}
