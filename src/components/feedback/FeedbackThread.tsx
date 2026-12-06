import { Send } from "lucide-react";
import { sendFeedback } from "@/lib/actions/workspace";
import { localize } from "@/lib/content/types";
import type { Row } from "@/lib/db";
import type { FeedbackMessage } from "@/lib/types";

// Chat-style feedback thread shared by the learner and teacher views.
// Messages are oldest-first; the viewer's own messages align to the end.
export function FeedbackThread({
  messages,
  learnerId,
  teacherId,
  submissionId,
  back,
  locale,
  viewerIsTeacher,
  names,
  intro,
  placeholder,
}: {
  messages: Row<FeedbackMessage>[];
  learnerId: string;
  teacherId: string;
  submissionId?: string | null;
  back: string;
  locale: string;
  viewerIsTeacher: boolean;
  names: { teacher: string; learner: string };
  intro?: { text: string; grade?: number | null } | null;
  placeholder?: string;
}) {
  const t = localize(locale);
  const time = (iso: string) => new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const bubble = (mine: boolean, who: string, body: string, at?: string, key?: string) => (
    <li key={key} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] px-3.5 py-2.5 ${mine ? "bg-ink text-white" : "border border-rule bg-white text-ink"}`}>
        <p className={`text-[11px] font-bold uppercase tracking-wider ${mine ? "text-sun" : "text-muted"}`}>
          {who}
          {at && <span className="ms-2 font-semibold normal-case tracking-normal opacity-70">{time(at)}</span>}
        </p>
        <p className="mt-1 whitespace-pre-wrap text-[14.5px] leading-relaxed" dir="auto">{body}</p>
      </div>
    </li>
  );

  return (
    <div className="space-y-3">
      <ul className="space-y-2.5">
        {intro && bubble(viewerIsTeacher, names.teacher, `${intro.grade != null ? `${t({ ar: "العلامة", en: "Grade", fr: "Note" })}: ${intro.grade}/100\n` : ""}${intro.text}`, undefined, "intro")}
        {messages.map((m) => bubble(m.fromTeacher === viewerIsTeacher, m.fromTeacher ? names.teacher : names.learner, m.body, m.$createdAt, m.$id))}
        {!intro && messages.length === 0 && (
          <li className="text-[13.5px] text-muted">{t({ ar: "لا رسائل بعد. ابدأ المحادثة.", en: "No messages yet — start the conversation.", fr: "Aucun message — lancez la conversation." })}</li>
        )}
      </ul>
      <form action={sendFeedback} className="flex items-end gap-2">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="learnerId" value={learnerId} />
        <input type="hidden" name="teacherId" value={teacherId} />
        {submissionId && <input type="hidden" name="submissionId" value={submissionId} />}
        <input type="hidden" name="back" value={back} />
        <label className="sr-only" htmlFor={`msg-${submissionId ?? "general"}`}>{t({ ar: "رسالتك", en: "Your message", fr: "Votre message" })}</label>
        <textarea
          id={`msg-${submissionId ?? "general"}`}
          name="body"
          required
          rows={2}
          maxLength={4000}
          dir="auto"
          placeholder={placeholder ?? (viewerIsTeacher ? t({ ar: "اكتب ملاحظة أو توجيهًا للمتعلم…", en: "Write a note or guidance for the learner…", fr: "Écrivez une note pour l'élève…" }) : t({ ar: "اسأل أستاذك أو ردّ على ملاحظته…", en: "Ask your teacher or reply to their feedback…", fr: "Posez une question ou répondez…" }))}
          className="min-w-0 flex-1 border border-rule bg-white px-3 py-2.5 text-[14.5px] outline-none focus:border-ink"
        />
        <button type="submit" className="inline-flex h-11 items-center gap-2 bg-ink px-4 text-[14px] font-bold text-sun hover:bg-[#2a2a2a]">
          <Send className="size-4 rtl:rotate-180" aria-hidden />
          {t({ ar: "أرسل", en: "Send", fr: "Envoyer" })}
        </button>
      </form>
    </div>
  );
}
