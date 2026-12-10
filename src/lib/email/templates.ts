// Branded HTML emails — black header band + white logo, ink text, yellow CTA.
// Table-based layout for email-client compatibility; all styling is inline.

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const SUN = "#FFDD00";
const INK = "#141414";
const LINK = "#1a6fb0";

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

type Copy = {
  preheader: string;
  headline: string;
  body: string[]; // paragraphs — escaped before use
  ctaLabel?: string;
  ctaNote?: string;
  footer: string;
};

function layout(copy: Copy, ctaUrl?: string) {
  const paragraphs = copy.body
    .map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${INK};">${escapeHtml(p)}</p>`)
    .join("");
  const cta = copy.ctaLabel && ctaUrl
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 8px;"><tr><td style="border-radius:6px;background:${SUN};">
         <a href="${ctaUrl}" style="display:inline-block;padding:13px 30px;font-size:15px;font-weight:700;color:#141414;text-decoration:none;">${escapeHtml(copy.ctaLabel)}</a>
       </td></tr></table>`
    : "";
  const ctaNote = copy.ctaNote && ctaUrl
    ? `<p style="margin:14px 0 0;font-size:12px;line-height:1.6;color:#555;word-break:break-all;">${escapeHtml(copy.ctaNote)}<br><a href="${ctaUrl}" style="color:${LINK};">${ctaUrl}</a></p>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');body{font-family:'Inter','Helvetica Neue',Arial,sans-serif;}</style>
<title>${escapeHtml(copy.headline)}</title></head>
<body style="margin:0;padding:0;background:#f5f4f2;">
<span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(copy.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f4f2;">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
    <tr><td style="background:${INK};border-radius:14px 14px 0 0;padding:22px 32px;">
      <img src="${SITE}/Brandfinal.png" width="118" alt="I Love English — Eritt" style="display:block;height:auto;border:0;" />
      <span style="display:block;font-size:10px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#FFDD00;margin-top:8px;">I love English</span>
    </td></tr>
    <tr><td style="background:#ffffff;padding:32px;font-family:Arial,Helvetica,sans-serif;">
      <h1 style="margin:0 0 18px;font-family:'Inter','Helvetica Neue',Arial,sans-serif;font-size:24px;font-weight:700;letter-spacing:-0.02em;color:${INK};">${escapeHtml(copy.headline)}</h1>
      ${paragraphs}
      ${cta}
      ${ctaNote}
    </td></tr>
    <tr><td style="padding:20px 32px 28px;font-family:Arial,Helvetica,sans-serif;">
      <p style="margin:0;font-size:11px;line-height:1.6;color:#8a8a8a;">${escapeHtml(copy.footer)}<br>
      <a href="${SITE}" style="color:${LINK};text-decoration:none;">eritt.co.uk</a> — I Love English, Algeria</p>
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;

  const text = [copy.headline, "", ...copy.body, ctaUrl ? `\n${copy.ctaLabel ?? "Open"}: ${ctaUrl}` : "", "", copy.footer, SITE].join("\n");
  return { html, text };
}

export function signupConfirmEmail(to: string, name: string, token: string, locale = "en") {
  const url = `${SITE}/${locale}/verify-email?token=${encodeURIComponent(token)}`;
  return {
    subject: "Confirm your I Love English account",
    to,
    ...layout(
      {
        preheader: "One tap to confirm your account.",
        headline: `Welcome${name ? `, ${name}` : ""}!`,
        body: [
          "Thanks for creating your I Love English account.",
          "Please confirm this email address to keep your account secure and unlock progress tracking, certificates and class features.",
          "The link expires in 48 hours.",
        ],
        ctaLabel: "Confirm my email",
        ctaNote: "Or paste this link in your browser:",
        footer: "If you did not create this account, you can safely ignore this email.",
      },
      url,
    ),
  };
}

export function welcomeEmail(to: string, name: string, locale = "en") {
  const url = `${SITE}/${locale}/dashboard`;
  return {
    subject: "Your account is ready — start learning",
    to,
    ...layout(
      {
        preheader: "Your path is ready on I Love English.",
        headline: "You're all set!",
        body: [
          `Hi${name ? ` ${name}` : ""}, your email is confirmed and your learning path is ready.`,
          "Take the short level check, then follow step-by-step lessons with review built in.",
        ],
        ctaLabel: "Open my dashboard",
        footer: "Enjoy learning — the I Love English team.",
      },
      url,
    ),
  };
}

export function passwordResetEmail(to: string, resetUrl: string) {
  return {
    subject: "Reset your I Love English password",
    to,
    ...layout(
      {
        preheader: "Reset link — valid for one hour.",
        headline: "Reset your password",
        body: [
          "We received a request to reset the password for your account.",
          "If that was not you, ignore this email — your password will not change.",
        ],
        ctaLabel: "Choose a new password",
        ctaNote: "Or paste this link in your browser:",
        footer: "This link expires in 1 hour for your security.",
      },
      resetUrl,
    ),
  };
}

export function subscriptionReceiptEmail(to: string, name: string, plan: string, amount: string, locale = "en") {
  const url = `${SITE}/${locale}/subscription`;
  return {
    subject: `Receipt — ${plan} on I Love English`,
    to,
    ...layout(
      {
        preheader: `${plan} — ${amount}`,
        headline: "Payment received",
        body: [
          `Hi${name ? ` ${name}` : ""}, thanks — your ${plan} plan is now active.`,
          `Amount charged: ${amount}. Manage or cancel your plan anytime from your subscription page.`,
        ],
        ctaLabel: "Manage my plan",
        footer: "Keep this email for your records.",
      },
      url,
    ),
  };
}
