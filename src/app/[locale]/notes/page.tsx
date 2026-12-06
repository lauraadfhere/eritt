import type { Metadata } from "next";
import { MessageSquareText, Pencil, Pin, PinOff, Search, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Callout } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { requireSession } from "@/lib/session";
import { deleteNote, saveNote, togglePinNote } from "@/lib/actions/workspace";
import { Query, list, safe } from "@/lib/db";
import { lessonById, lessons, slugForId } from "@/lib/library";
import { localize, pick } from "@/lib/content/types";
import type { FeedbackMessage, Note } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/notes">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, { ar: "ملاحظاتي", en: "My notes", fr: "Mes notes" }) };
}

const field = "w-full border border-rule bg-white px-3 py-2.5 text-[14.5px] outline-none focus:border-ink";

// Personal notes (free or attached to a lesson, also captured from the
// slide reader) plus the latest notes from teachers.
export default async function NotesPage({ params, searchParams }: PageProps<"/[locale]/notes">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requireSession();
  const q = (typeof sp.q === "string" ? sp.q : "").trim().toLowerCase();
  const lessonFilter = typeof sp.lesson === "string" ? sp.lesson : "";

  const [notes, teacherNotes] = await Promise.all([
    safe(() => list<Note>("notes", [Query.equal("profileId", session.active.$id), Query.orderDesc("$updatedAt"), Query.limit(300)]), []),
    safe(() => list<FeedbackMessage>("feedback_messages", [Query.equal("learnerId", session.active.$id), Query.equal("fromTeacher", true), Query.orderDesc("$createdAt"), Query.limit(5)]), []),
  ]);
  const editing = typeof sp.edit === "string" ? notes.find((n) => n.$id === sp.edit) : undefined;
  const shown = notes
    .filter((n) => (!lessonFilter || n.lessonId === lessonFilter) && (!q || `${n.title} ${n.body ?? ""}`.toLowerCase().includes(q)))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const usedLessons = [...new Set(notes.map((n) => n.lessonId).filter(Boolean))] as string[];
  const back = `/notes${lessonFilter ? `?lesson=${lessonFilter}` : ""}`;
  const date = (iso: string) => new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : locale, { day: "numeric", month: "short" }).format(new Date(iso));

  return (
    <LearnShell active="/notes">
      <div className="space-y-6">
        <header>
          <h1 className="font-hand text-[2.4rem] leading-tight text-ink">{t({ ar: "ملاحظاتي", en: "My notes", fr: "Mes notes" })}</h1>
          <p className="mt-1 text-[14px] text-muted">{t({ ar: "دوّن القواعد والكلمات والأسئلة — حرة أو مرتبطة بدرس. يمكنك أيضًا الحفظ من قارئ الشرائح.", en: "Jot down rules, words and questions — free or linked to a lesson. You can also save from the slide reader.", fr: "Notez règles, mots et questions — libres ou liés à une leçon." })}</p>
        </header>
        {sp.saved && <Callout tone="success">{t({ ar: "حُفظت الملاحظة.", en: "Note saved.", fr: "Note enregistrée." })}</Callout>}

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <form action={saveNote} className="space-y-3 border border-rule bg-panel p-4">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="back" value={back} />
              {editing && <input type="hidden" name="id" value={editing.$id} />}
              <input name="title" defaultValue={editing?.title} maxLength={120} placeholder={t({ ar: "العنوان", en: "Title", fr: "Titre" })} aria-label={t({ ar: "العنوان", en: "Title", fr: "Titre" })} className={`${field} font-semibold`} dir="auto" />
              <textarea name="body" defaultValue={editing?.body ?? ""} rows={4} maxLength={5000} placeholder={t({ ar: "اكتب ملاحظتك…", en: "Write your note…", fr: "Écrivez votre note…" })} aria-label={t({ ar: "الملاحظة", en: "Note", fr: "Note" })} className={field} dir="auto" />
              <div className="flex flex-wrap items-center gap-3">
                <select name="lessonId" defaultValue={editing?.lessonId ?? lessonFilter} aria-label={t({ ar: "درس مرتبط", en: "Linked lesson", fr: "Leçon liée" })} className="h-10 border border-rule bg-white px-2 text-[14px]">
                  <option value="">{t({ ar: "بدون درس", en: "No lesson", fr: "Sans leçon" })}</option>
                  {lessons.map((l) => <option key={l.id} value={l.id}>{l.id} · {l.title}</option>)}
                </select>
                <button type="submit" className="h-10 bg-ink px-5 text-[14px] font-bold text-sun hover:bg-[#2a2a2a]">{editing ? t({ ar: "حدّث", en: "Update note", fr: "Mettre à jour" }) : t({ ar: "احفظ", en: "Save note", fr: "Enregistrer" })}</button>
                {editing && <Link href={back} className="text-[13px] font-semibold text-muted hover:text-ink">{t({ ar: "إلغاء", en: "Cancel", fr: "Annuler" })}</Link>}
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <form role="search" className="flex">
                {lessonFilter && <input type="hidden" name="lesson" value={lessonFilter} />}
                <input name="q" defaultValue={q} placeholder={t({ ar: "ابحث في ملاحظاتك…", en: "Search your notes…", fr: "Rechercher…" })} aria-label={t({ ar: "ابحث", en: "Search", fr: "Rechercher" })} className="h-10 w-56 border border-rule px-3 text-[14px] outline-none focus:border-ink" />
                <button type="submit" aria-label={t({ ar: "ابحث", en: "Search", fr: "Rechercher" })} className="grid h-10 w-10 place-items-center bg-ink text-sun"><Search className="size-4" aria-hidden /></button>
              </form>
              <Link href="/notes" className={`border px-3 py-2 text-[13px] font-bold ${!lessonFilter ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>{t({ ar: "الكل", en: "All", fr: "Tout" })} ({notes.length})</Link>
              {usedLessons.map((id) => (
                <Link key={id} href={`/notes?lesson=${id}`} className={`border px-3 py-2 text-[13px] font-bold ${lessonFilter === id ? "border-ink bg-ink text-sun" : "border-rule text-ink hover:border-ink"}`}>{id}</Link>
              ))}
            </div>

            {shown.length === 0 ? (
              <p className="border border-dashed border-ink/30 p-6 text-center text-[14px] text-muted">{t({ ar: "لا ملاحظات هنا بعد.", en: "No notes here yet.", fr: "Aucune note ici." })}</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {shown.map((n) => {
                  const lesson = n.lessonId ? lessonById(n.lessonId) : null;
                  return (
                    <li key={n.$id} className={`flex flex-col border bg-white p-4 ${n.pinned ? "border-ink border-s-4 border-s-sun" : "border-rule"}`}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-[17px] font-bold leading-snug text-ink" dir="auto">{n.title}</h3>
                        <span className="shrink-0 text-[11.5px] font-semibold text-muted">{date(n.$updatedAt)}</span>
                      </div>
                      {n.body && <p className="mt-1.5 line-clamp-6 flex-1 whitespace-pre-wrap text-[14px] leading-relaxed text-text" dir="auto">{n.body}</p>}
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-rule pt-2.5">
                        {lesson ? <Link href={`/lessons/${slugForId(lesson.id) ?? ""}/reader`} className="truncate text-[12.5px] font-bold text-link hover:underline" lang="en">{lesson.id} · {lesson.title}</Link> : <span />}
                        <span className="flex shrink-0 items-center gap-1">
                          <form action={togglePinNote}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="id" value={n.$id} />
                            <input type="hidden" name="back" value={back} />
                            <button type="submit" aria-label={n.pinned ? t({ ar: "إلغاء التثبيت", en: "Unpin", fr: "Désépingler" }) : t({ ar: "ثبّت", en: "Pin", fr: "Épingler" })} className="grid size-8 place-items-center text-muted hover:text-ink">{n.pinned ? <PinOff className="size-4" aria-hidden /> : <Pin className="size-4" aria-hidden />}</button>
                          </form>
                          <Link href={`/notes?edit=${n.$id}`} aria-label={t({ ar: "تعديل", en: "Edit", fr: "Modifier" })} className="grid size-8 place-items-center text-muted hover:text-ink"><Pencil className="size-4" aria-hidden /></Link>
                          <form action={deleteNote}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="id" value={n.$id} />
                            <input type="hidden" name="back" value={back} />
                            <button type="submit" aria-label={t({ ar: "حذف", en: "Delete", fr: "Supprimer" })} className="grid size-8 place-items-center text-muted hover:text-danger"><Trash2 className="size-4" aria-hidden /></button>
                          </form>
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <aside className="h-fit bg-ink p-5 text-white">
            <h2 className="flex items-center gap-2 font-display text-[18px] font-bold"><MessageSquareText className="size-5 text-sun" aria-hidden />{t({ ar: "من أساتذتك", en: "From your teachers", fr: "De vos enseignants" })}</h2>
            {teacherNotes.length === 0 ? (
              <p className="mt-3 text-[13.5px] text-white/70">{t({ ar: "تظهر هنا آخر ملاحظات أستاذك.", en: "Your teacher's latest notes appear here.", fr: "Les dernières notes de l'enseignant apparaissent ici." })}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {teacherNotes.map((m) => (
                  <li key={m.$id} className="border-s-2 border-sun ps-3">
                    <p className="line-clamp-3 text-[13.5px] leading-relaxed" dir="auto">{m.body}</p>
                    <p className="mt-0.5 text-[11.5px] text-white/50">{date(m.$createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/feedback" className="mt-4 inline-block text-[13px] font-bold text-sun hover:underline">{t({ ar: "افتح المحادثة ←", en: "Open the conversation →", fr: "Ouvrir la conversation →" })}</Link>
          </aside>
        </div>
      </div>
    </LearnShell>
  );
}
