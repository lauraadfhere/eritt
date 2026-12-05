import { randomUUID } from "crypto";
import { createTicket } from "@/lib/actions/roles";
import { localize } from "@/lib/content/types";

const TOPICS = [
  { value: "account", ar: "الحساب", en: "Account" },
  { value: "billing", ar: "الاشتراك والدفع", en: "Billing" },
  { value: "content", ar: "المحتوى", en: "Content" },
  { value: "technical", ar: "مشكلة تقنية", en: "Technical issue" },
  { value: "safety", ar: "السلامة", en: "Safety" },
  { value: "partnership", ar: "شراكة", en: "Partnership" },
  { value: "other", ar: "أخرى", en: "Other" },
];

const input =
  "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

// Server form — posts to the createTicket server action so the message is
// stored in the tickets table for the support team instead of opening mailto:.
export async function TicketForm({
  locale,
  back = "/contact",
  defaultTopic = "other",
  sent = false,
}: {
  locale: string;
  back?: string;
  defaultTopic?: string;
  sent?: boolean;
}) {
  const t = localize(locale);
  const id = randomUUID();

  return (
    <form action={createTicket} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="back" value={back} />
      {/* Honeypot — real users never see or fill this field */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {sent && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {t({
            ar: "وصلتنا رسالتك. سيرد فريق الدعم على بريدك قريباً.",
            en: "Your message reached us. The support team will reply to your email soon.",
          })}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-bold text-primary-dark">
            {t({ ar: "الاسم", en: "Name" })}
          </label>
          <input id={`${id}-name`} name="name" className={input} maxLength={80} />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-bold text-primary-dark">
            {t({ ar: "البريد الإلكتروني", en: "Email" })} *
          </label>
          <input id={`${id}-email`} name="email" type="email" required className={input} maxLength={120} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-topic`} className="text-sm font-bold text-primary-dark">
            {t({ ar: "الموضوع", en: "Topic" })}
          </label>
          <select id={`${id}-topic`} name="topic" defaultValue={defaultTopic} className={input}>
            {TOPICS.map((topic) => (
              <option key={topic.value} value={topic.value}>
                {t(topic)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-subject`} className="text-sm font-bold text-primary-dark">
            {t({ ar: "العنوان", en: "Subject" })} *
          </label>
          <input id={`${id}-subject`} name="subject" required className={input} maxLength={160} />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-body`} className="text-sm font-bold text-primary-dark">
          {t({ ar: "رسالتك", en: "Your message" })} *
        </label>
        <textarea id={`${id}-body`} name="body" required rows={5} className={input} maxLength={5000} />
      </div>

      <button
        type="submit"
        className="rounded-md bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark"
      >
        {t({ ar: "أرسل الرسالة", en: "Send message" })}
      </button>
    </form>
  );
}
