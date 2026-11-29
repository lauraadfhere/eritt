"use client";

import { useState } from "react";
import { useLocale } from "next-intl";

// The form composes a mailto: link on the device, so no third-party form service
// receives the message and nothing is stored on the server.
export function ContactForm({
  to,
  defaultTopic = "",
}: {
  to: string;
  defaultTopic?: string;
}) {
  const locale = useLocale();
  const l = (ar: string, en: string) => (locale === "en" ? en : ar);
  const [opened, setOpened] = useState(false);

  const inputClass =
    "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const sender = String(data.get("email") ?? "").trim();
    const topic = String(data.get("topic") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const subject = `${l("رسالة من موقع I love English", "Message from the I love English site")} — ${topic}`;
    const body = [
      `${l("الاسم", "Name")}: ${name}`,
      `${l("البريد الإلكتروني", "Email")}: ${sender}`,
      `${l("الموضوع", "Topic")}: ${topic}`,
      "",
      message,
    ].join("\n");

    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-primary-dark">
          {l("الاسم", "Name")}
          <input name="name" type="text" required autoComplete="name" className={inputClass} />
        </label>
        <label className="block text-sm font-semibold text-primary-dark">
          {l("البريد الإلكتروني", "Email")}
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            dir="ltr"
            className={inputClass}
          />
        </label>
      </div>

      <label className="block text-sm font-semibold text-primary-dark">
        {l("الموضوع", "Topic")}
        <select name="topic" defaultValue={defaultTopic} className={inputClass}>
          <option value={l("استفسار عام", "General question")}>{l("استفسار عام", "General question")}</option>
          <option value={l("شراكة", "Partnership")}>{l("شراكة", "Partnership")}</option>
          <option value={l("حساب أو دفع", "Account or payment")}>{l("حساب أو دفع", "Account or payment")}</option>
          <option value={l("خطأ في محتوى", "Content mistake")}>{l("خطأ في محتوى", "Content mistake")}</option>
        </select>
      </label>

      <label className="block text-sm font-semibold text-primary-dark">
        {l("الرسالة", "Message")}
        <textarea name="message" required rows={6} className={inputClass} />
      </label>

      <button
        type="submit"
        className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white transition hover:bg-primary-dark"
      >
        {l("فتح تطبيق البريد", "Open email app")}
      </button>

      {opened && (
        <p role="status" className="rounded-md bg-green-light px-3 py-2 text-sm text-green">
          {l(
            "إن لم يُفتح تطبيق البريد تلقائياً، اكتب إلينا مباشرة على",
            "If your email app did not open, write to us directly at",
          )}{" "}
          <span dir="ltr">{to}</span>.
        </p>
      )}
    </form>
  );
}
