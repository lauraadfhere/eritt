"use server";

import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { create } from "@/lib/db";
import { requireSession } from "@/lib/session";
import type { Ticket } from "@/lib/types";

const LEVELS = new Set(["A1", "A2", "B1", "B2"]);

// A learner asks the teaching team for a level test — lands in admin support
// as a normal ticket so staff can assign and track it.
export async function requestLevelTest(formData: FormData) {
  const locale = routing.locales.includes(String(formData.get("locale")) as (typeof routing.locales)[number])
    ? String(formData.get("locale"))
    : routing.defaultLocale;
  const level = String(formData.get("level") ?? "").toUpperCase();
  if (!LEVELS.has(level)) redirect(`/${locale}/level-test?error=level`);
  const session = await requireSession();
  const note = String(formData.get("note") ?? "").trim().slice(0, 500);

  await create<Ticket>("tickets", {
    userId: session.user.id,
    email: session.user.email,
    name: session.active.name,
    topic: "content",
    subject: `Level test request — ${level}`,
    body: `${session.active.name} requests a ${level} level test.\nCurrent CEFR: ${session.active.cefrCurrent ?? "unknown"}.${note ? `\n\nNote from the learner:\n${note}` : ""}`,
    status: "open",
    priority: "normal",
    assignee: null,
  });
  redirect(`/${locale}/level-test?level=${level}&sent=1`);
}
