"use client";

import { useState } from "react";
import { useLocale } from "next-intl";

type DemoReply = {
  match: string[];
  reply: string;
  correction?: string;
};

type Message = {
  id: number;
  role: "ai" | "learner";
  text: string;
  correction?: string;
  reported?: boolean;
};

export function AiPractice({
  opening,
  demo,
  fallback,
  reportLabel,
  reportedLabel,
}: {
  opening: string;
  demo: DemoReply[];
  fallback: string;
  reportLabel: string;
  reportedLabel: string;
}) {
  const locale = useLocale();
  const l = (ar: string, en: string) => (locale === "en" ? en : ar);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "ai", text: opening },
  ]);
  const [draft, setDraft] = useState("");
  const [nextId, setNextId] = useState(1);

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const lowered = text.toLowerCase();
    const found = demo.find((entry) =>
      entry.match.some((word) => lowered.includes(word.toLowerCase())),
    );

    const learnerMessage: Message = { id: nextId, role: "learner", text };
    const aiMessage: Message = {
      id: nextId + 1,
      role: "ai",
      text: found ? found.reply : fallback,
      correction: found?.correction,
    };

    setMessages((prev) => [...prev, learnerMessage, aiMessage]);
    setNextId((id) => id + 2);
    setDraft("");
  }

  function report(id: number) {
    setMessages((prev) =>
      prev.map((message) => (message.id === id ? { ...message, reported: true } : message)),
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-white">
      <div className="max-h-[28rem] space-y-4 overflow-y-auto p-5">
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.role === "learner" ? "ms-auto max-w-[85%]" : "max-w-[90%]"}
          >
            <div
              className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                message.role === "learner"
                  ? "bg-primary text-white"
                  : "bg-panel text-foreground"
              }`}
              dir="ltr"
            >
              {message.text}
            </div>

            {message.correction && (
              <p className="mt-1.5 rounded-lg bg-accent/10 px-3 py-2 text-xs text-[#92400e]" dir="ltr">
                {message.correction}
              </p>
            )}

            {message.role === "ai" && message.id !== 0 && (
              <div className="mt-1.5">
                {message.reported ? (
                  <p className="text-xs text-teal">{reportedLabel}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => report(message.id)}
                    className="text-xs text-muted underline underline-offset-4 transition hover:text-primary"
                  >
                    {reportLabel}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={send} className="flex flex-wrap gap-2 border-t border-line p-4">
        <label htmlFor="ai-turn" className="sr-only">
          {l("ردّك بالإنجليزية", "Your reply in English")}
        </label>
        <input
          id="ai-turn"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={l("اكتب ردّك بالإنجليزية…", "Write your reply in English…")}
          dir="ltr"
          className="min-w-0 flex-1 rounded-md border border-line px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="submit"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark"
        >
          {l("أرسل", "Send")}
        </button>
      </form>
    </div>
  );
}
