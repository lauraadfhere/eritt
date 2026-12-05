import "server-only";
// SMTP transport for platform mail. Reads credentials from env:
//
//   SMTP_HOST      e.g. smtp.resend.com / smtp.sendgrid.net / mail.eritt.co.uk
//   SMTP_PORT      465 (TLS) or 587 (STARTTLS)      — default 587
//   SMTP_SECURE    "true" forces TLS on connect     — default: port 465 only
//   SMTP_USER      SMTP username / API user
//   SMTP_PASS      SMTP password / API key
//   SMTP_FROM      sender identity, e.g. "I Love English <no-reply@eritt.co.uk>"
//   EMAIL_DEV_TO   optional: reroute every message to this inbox while testing
//
// When SMTP_HOST is not configured, sendEmail() logs and resolves { sent:false }
// so the app stays fully functional in development.

export type SendResult = { sent: boolean; reason?: string };

export const emailConfigured = () => Boolean(process.env.SMTP_HOST);

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SendResult> {
  if (!process.env.SMTP_HOST) {
    console.warn(`[email] SMTP not configured — skipped "${subject}" → ${to}`);
    return { sent: false, reason: "unconfigured" };
  }
  try {
    const nodemailer = (await import("nodemailer")).default;
    const port = Number(process.env.SMTP_PORT ?? 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM ?? "I Love English <no-reply@eritt.co.uk>",
      to: process.env.EMAIL_DEV_TO || to,
      subject,
      html,
      text,
    });
    return { sent: true };
  } catch (error) {
    console.error(`[email] send failed "${subject}" → ${to}:`, error);
    return { sent: false, reason: "error" };
  }
}
