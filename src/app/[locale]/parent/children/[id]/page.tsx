import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge, Breadcrumbs, Callout, DataTable, Field, Page, Panel, Select, StatGrid, Submit } from "@/components/ui";
import { ParentShell } from "@/components/parent/ParentShell";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { updateChild } from "@/lib/actions/roles";
import { switchProfile } from "@/lib/actions/learn";
import { progressFor, reviewCounts, summarize } from "@/lib/learn/data";
import { lessonById } from "@/lib/library";
import { Query, get, list } from "@/lib/db";
import { daysAgoMs } from "@/lib/time";
import type { Consent, Profile } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/parent/children/[id]">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "تقرير الطفل", en: "Child report", fr: "Rapport de l'enfant" }) };
}

export default async function ChildPage({ params, searchParams }: PageProps<"/[locale]/parent/children/[id]">) {
  const { locale, id } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requirePermission("children.manage");
  const child = await get<Profile>("profiles", id);
  // ABAC: progress.read.child only for the managing guardian.
  if (!child || child.managedBy !== session.user.id) notFound();
  const [progress, reviews, consents] = await Promise.all([
    progressFor(child.$id),
    reviewCounts(child.$id),
    list<Consent>("consents", [Query.equal("subjectId", child.$id), Query.orderDesc("$createdAt"), Query.limit(20)]),
  ]);
  const s = summarize(progress);
  const weekAgo = daysAgoMs(7);
  const thisWeek = progress.filter((p) => p.completedAt && new Date(p.completedAt).getTime() > weekAgo);
  const purposes: Record<string, { ar: string; en: string; fr: string }> = {
    learning_progress: { ar: "تقدّم التعلّم", en: "Learning progress", fr: "Progrès" },
    voice_storage: { ar: "حفظ الصوت", en: "Voice storage", fr: "Voix" },
    ai_tutor: { ar: "المحادثة الآمنة", en: "Safe conversation", fr: "Conversation" },
  };

  return (
    <ParentShell active="/parent">
      <Page>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-link">{t({ ar: "تقرير الطفل", en: "Child report", fr: "Rapport de l'enfant" })}</p>
            <h1 className="mt-1 font-display text-[clamp(1.7rem,4vw,2.4rem)] font-black tracking-tight text-ink">{child.name}</h1>
            <p className="mt-1 text-[14px] text-muted">{t({ ar: "تقرير أسبوعي بسيط وإعدادات الحساب.", en: "A simple weekly report and the account settings.", fr: "Rapport hebdomadaire et réglages." })}</p>
          </div>
          <form action={switchProfile}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="profileId" value={child.$id} />
            <Submit size="sm">{t({ ar: `افتح مساحة ${child.name}`, en: `Open ${child.name}'s space`, fr: `Ouvrir l'espace de ${child.name}` })}</Submit>
          </form>
        </div>
        <Breadcrumbs items={[{ label: t({ ar: "لوحة الولي", en: "Parent dashboard", fr: "Espace parent" }), href: "/parent" }, { label: child.name }]} />
        {sp.saved && <Callout tone="success">{t({ ar: "حُفظت الإعدادات.", en: "Settings saved.", fr: "Réglages enregistrés." })}</Callout>}
        {(sp.consent || child.accountState === "pending_consent") && (
          <Callout tone="warn">{t({ ar: "امنح الموافقة أدناه ليتمكّن طفلك من البدء.", en: "Give consent below so your child can start.", fr: "Donnez votre accord ci-dessous pour que votre enfant commence." })}</Callout>
        )}
        <StatGrid
          items={[
            { label: t({ ar: "دروس هذا الأسبوع", en: "Lessons this week", fr: "Leçons cette semaine" }), value: String(thisWeek.length) },
            { label: t({ ar: "كل الدروس", en: "All lessons", fr: "Toutes les leçons" }), value: String(s.completed) },
            { label: t({ ar: "متوسط النتيجة", en: "Average score", fr: "Score moyen" }), value: s.completed ? `${s.avgScore}%` : "—" },
            { label: t({ ar: "كلمات متقنة", en: "Words mastered", fr: "Mots maîtrisés" }), value: `${reviews.mastered}/${reviews.total}` },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Panel title={t({ ar: "ما تعلّمه", en: "What they learned", fr: "Ce qui a été appris" })}>
            <DataTable
              columns={[t({ ar: "الدرس", en: "Lesson", fr: "Leçon" }), t({ ar: "النتيجة", en: "Score", fr: "Score" }), t({ ar: "التاريخ", en: "Date", fr: "Date" })]}
              empty={t({ ar: "لم يُكمل أي درس بعد.", en: "No lesson completed yet.", fr: "Aucune leçon terminée." })}
              rows={progress
                .filter((p) => p.status === "completed")
                .map((p) => [<span key="l" lang="en">{lessonById(p.lessonId)?.title ?? p.lessonId}</span>, `${Math.round((p.score ?? 0) * 100)}%`, p.completedAt ? new Date(p.completedAt).toLocaleDateString(locale) : "—"])}
            />
          </Panel>

          <Panel title={t({ ar: "الإعدادات والموافقات", en: "Settings and consent", fr: "Réglages et consentements" })}>
            <form action={updateChild} className="space-y-4">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={child.$id} />
              <Field label={t({ ar: "الاسم", en: "Name", fr: "Prénom" })} name="name" defaultValue={child.name} maxLength={40} />
              <Select label={t({ ar: "الوقت اليومي", en: "Daily time limit", fr: "Limite quotidienne" })} name="screenTime" defaultValue={String(child.screenTimeMinutes ?? 20)} options={[10, 15, 20, 30, 45, 60].map((m) => ({ value: String(m), label: `${m} min` }))} />
              <fieldset className="space-y-2 text-[14px]">
                <label className="flex items-start gap-2"><input type="checkbox" name="consent" defaultChecked={child.consentData} className="mt-0.5 size-4 accent-[var(--color-brand)]" />{t({ ar: "أوافق على معالجة تقدّم طفلي", en: "I consent to processing my child's progress", fr: "J'accepte le suivi des progrès" })}</label>
                <label className="flex items-start gap-2"><input type="checkbox" name="ai" defaultChecked={child.aiEnabled} className="mt-0.5 size-4 accent-[var(--color-brand)]" />{t({ ar: "المحادثة المبرمجة الآمنة", en: "Safe scripted conversation", fr: "Conversation scénarisée" })}</label>
                <label className="flex items-start gap-2"><input type="checkbox" name="voice" defaultChecked={child.consentVoice} className="mt-0.5 size-4 accent-[var(--color-brand)]" />{t({ ar: "حفظ التسجيلات الصوتية", en: "Store voice recordings", fr: "Conserver les enregistrements" })}</label>
              </fieldset>
              <Submit>{t({ ar: "احفظ", en: "Save", fr: "Enregistrer" })}</Submit>
            </form>
            {consents.length > 0 && (
              <ul className="mt-5 space-y-1 border-t border-rule pt-4 text-[12px] text-muted">
                {consents.map((c) => (
                  <li key={c.$id}>
                    {new Date(c.$createdAt).toLocaleDateString(locale)} · {t(purposes[c.purpose] ?? { ar: c.purpose, en: c.purpose })} · <Badge tone={c.granted ? "brand" : "muted"}>{c.granted ? t({ ar: "منح", en: "granted", fr: "accordé" }) : t({ ar: "سحب", en: "withdrawn", fr: "retiré" })}</Badge> · v{c.policyVersion}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </Page>
    </ParentShell>
  );
}
