import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Baby, BookOpenCheck, ShieldCheck, Timer, UserPlus, Users } from "lucide-react";
import { Badge, Callout, EmptyState, Field, Page, Panel, Select, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { ParentShell } from "@/components/parent/ParentShell";
import { requirePermission, requireSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { localize } from "@/lib/content/types";
import { createChild } from "@/lib/actions/roles";
import { applyForRole, switchProfile } from "@/lib/actions/learn";
import { AGE_STAGES } from "@/lib/learn/taxonomy";
import { progressFor, summarize } from "@/lib/learn/data";
import { Query, list } from "@/lib/db";
import type { Profile } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/parent">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "لوحة الولي", en: "Parent dashboard", fr: "Espace parent" }) };
}

export default async function ParentPage({ params, searchParams }: PageProps<"/[locale]/parent">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const base = await requireSession();

  if (!can(base.user.roles, "children.manage")) {
    return (
      <>
        <HeroBanner title={t({ ar: "لوحة الولي", en: "Parent dashboard", fr: "Espace parent" })} description={t({ ar: "أنشئ ملفات أطفالك، وامنح الموافقة، وتابع تقدّمهم بأمان.", en: "Create your children's profiles, give consent and follow their progress safely.", fr: "Créez les profils de vos enfants, donnez votre accord et suivez leurs progrès." })} />
        <Page narrow>
          <Callout tone="info">{t({ ar: "فعّل دور الولي لحسابك للبدء. لا يحتاج الطفل بريداً إلكترونياً ولا تاريخ ميلاد دقيقاً.", en: "Turn on the parent role for your account to start. A child needs no email and no exact birth date.", fr: "Activez le rôle parent pour commencer. L'enfant n'a besoin ni d'e-mail ni de date de naissance exacte." })}</Callout>
          <form action={applyForRole}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="role" value="parent" />
            <Submit>{t({ ar: "أنا ولي أمر", en: "I am a parent", fr: "Je suis parent" })}</Submit>
          </form>
        </Page>
      </>
    );
  }

  const session = await requirePermission("children.manage");
  const children = await list<Profile>("profiles", [Query.equal("managedBy", session.user.id), Query.limit(10)]);
  const progress = await Promise.all(children.map((c) => progressFor(c.$id)));
  const kidStages = AGE_STAGES.filter((s) => s.slug === "little" || s.slug === "explorer" || s.slug === "teen");

  const weekMs = 7 * 86_400_000;
  const weekly = progress.map((rows) => rows.filter((p) => p.status === "completed" && p.completedAt && Date.now() - new Date(p.completedAt).getTime() < weekMs).length);
  const weeklyTotal = weekly.reduce((n, c) => n + c, 0);
  const pending = children.filter((c) => c.accountState === "pending_consent").length;

  const stats = [
    { icon: Users, tile: "bg-sun text-ink", accent: "bg-sun", label: t({ ar: "ملفات الأطفال", en: "Child profiles", fr: "Profils enfants" }), value: String(children.length) },
    { icon: BookOpenCheck, tile: "bg-link/10 text-link", accent: "bg-link", label: t({ ar: "دروس هذا الأسبوع", en: "Lessons this week", fr: "Leçons cette semaine" }), value: String(weeklyTotal) },
    { icon: ShieldCheck, tile: pending ? "bg-warn/15 text-warn" : "bg-sun-soft text-ink/70", accent: pending ? "bg-warn" : "bg-ink/15", label: t({ ar: "موافقات بانتظارك", en: "Pending consent", fr: "Consentements en attente" }), value: String(pending) },
  ];

  return (
    <ParentShell active="/parent">
      <Page>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-link">{t({ ar: "العائلة", en: "Family", fr: "Famille" })}</p>
            <h1 className="mt-1 font-display text-[clamp(1.7rem,4vw,2.4rem)] font-black tracking-tight text-ink">
              {t({ ar: `أهلاً، ${p0(session.profile.name)}`, en: `Hi, ${p0(session.profile.name)}`, fr: `Bonjour, ${p0(session.profile.name)}` })}
            </h1>
            <p className="mt-1 max-w-xl text-[14px] text-muted">
              {t({ ar: "تابع تقدّم أطفالك، وامنح الموافقات، وتحكّم في وقت الشاشة من مكان واحد.", en: "Follow your children's progress, grant consent and manage screen time in one place.", fr: "Suivez les progrès de vos enfants, gérez les consentements et le temps d'écran." })}
            </p>
          </div>
          {children.length < 4 && (
            <Link href="#add" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-bold text-sun shadow-sm transition hover:bg-[#2a2a2a]">
              <UserPlus className="size-4" aria-hidden />
              {t({ ar: "أضف طفلاً", en: "Add a child", fr: "Ajouter un enfant" })}
            </Link>
          )}
        </div>

        {sp.child && <Callout tone="info">{t({ ar: "للأطفال دون ١٢ سنة: أنشئ ملف الطفل هنا.", en: "For children under 12: create the child's profile here.", fr: "Pour les moins de 12 ans : créez le profil ici." })}</Callout>}
        {sp.error && <Callout tone="warn">{t({ ar: "أدخل الاسم واختر المرحلة.", en: "Enter a name and choose a stage.", fr: "Saisissez un prénom et une étape." })}</Callout>}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-rule bg-white p-5 shadow-sm">
              <span className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} aria-hidden />
              <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${s.tile}`}>
                <s.icon className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block text-[26px] font-black leading-none tracking-tight text-ink">{s.value}</span>
                <span className="mt-1 block text-[12px] font-semibold text-muted">{s.label}</span>
              </span>
            </div>
          ))}
        </div>

        {children.length === 0 ? (
          <EmptyState>{t({ ar: "لا ملفات أطفال بعد. أنشئ أول ملف أدناه.", en: "No child profiles yet. Create the first one below.", fr: "Aucun profil enfant. Créez-en un ci-dessous." })}</EmptyState>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {children.map((c, i) => {
              const s = summarize(progress[i]);
              const stage = AGE_STAGES.find((a) => a.slug === c.ageStage);
              const needsConsent = c.accountState === "pending_consent";
              const goal = Math.min(weekly[i], 5);
              return (
                <div key={c.$id} className={`group relative overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${needsConsent ? "border-warn/60" : "border-rule"}`}>
                  <span className={`absolute inset-x-0 top-0 h-1 ${needsConsent ? "bg-warn" : "bg-sun"}`} aria-hidden />
                  <div className="flex items-start justify-between gap-3 p-5 pb-0">
                    <div className="flex items-center gap-3.5">
                      <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-sun text-[20px] font-black text-ink shadow-sm">
                        {(c.name || "?").charAt(0).toUpperCase()}
                      </span>
                      <span>
                        <span className="block text-[16px] font-black tracking-tight text-ink">{c.name}</span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold text-muted">
                          <Baby className="size-3.5" aria-hidden />
                          {stage ? `${t(stage.name)} · ${stage.ages}` : t({ ar: "طفل", en: "Child", fr: "Enfant" })}
                        </span>
                      </span>
                    </div>
                    {c.accountState === "pending_consent" ? (
                      <Badge tone="warn">{t({ ar: "بانتظار موافقتك", en: "Needs your consent", fr: "Consentement requis" })}</Badge>
                    ) : (
                      <Badge tone="brand">{c.cefrCurrent ?? "A1"}</Badge>
                    )}
                  </div>

                  <dl className="mx-5 mt-5 grid grid-cols-3 gap-2 rounded-xl bg-panel p-3.5 text-center">
                    <div>
                      <dt className="text-[11px] font-semibold text-muted">{t({ ar: "هذا الأسبوع", en: "This week", fr: "Semaine" })}</dt>
                      <dd className="mt-0.5 text-[20px] font-black text-ink">{weekly[i]}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold text-muted">{t({ ar: "كل الدروس", en: "All lessons", fr: "Total" })}</dt>
                      <dd className="mt-0.5 text-[20px] font-black text-ink">{s.completed}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center justify-center gap-1 text-[11px] font-semibold text-muted"><Timer className="size-3" aria-hidden />{t({ ar: "الحد اليومي", en: "Daily limit", fr: "Limite" })}</dt>
                      <dd className="mt-0.5 text-[20px] font-black text-ink">{c.screenTimeMinutes ?? 20}′</dd>
                    </div>
                  </dl>

                  {/* Weekly goal — lessons done vs 5 */}
                  <div className="mx-5 mt-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
                      <span>{t({ ar: "هدف الأسبوع", en: "Weekly goal", fr: "Objectif de la semaine" })}</span>
                      <span className="font-black text-ink">{goal}/5</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-rule">
                      <span className={`block h-full rounded-full transition-all ${needsConsent ? "bg-warn" : "bg-link"}`} style={{ width: `${(goal / 5) * 100}%` }} />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 p-5 pt-0">
                    <form action={switchProfile}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="profileId" value={c.$id} />
                      <Submit size="sm" variant={c.accountState === "pending_consent" ? "secondary" : "primary"}>{t({ ar: `افتح مساحة ${c.name}`, en: `Open ${c.name}'s space`, fr: `Ouvrir l'espace de ${c.name}` })}</Submit>
                    </form>
                    <Link href={`/parent/children/${c.$id}`} className="ms-auto inline-flex min-h-8 items-center gap-1 text-[13px] font-bold text-link underline decoration-wavy underline-offset-4">
                      {t({ ar: "التقرير والإعدادات", en: "Report and settings", fr: "Rapport et réglages" })}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {children.length < 4 && (
          <div id="add" className="mt-8 scroll-mt-24">
            <Panel
              title={
                <span className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-lg bg-sun"><UserPlus className="size-4 text-ink" aria-hidden /></span>
                  {t({ ar: "أضف ملف طفل", en: "Add a child profile", fr: "Ajouter un enfant" })}
                </span>
              }
            >
              <form action={createChild} className="grid gap-5 sm:grid-cols-2">
                <input type="hidden" name="locale" value={locale} />
                <Field label={t({ ar: "الاسم الأول أو لقب", en: "First name or nickname", fr: "Prénom ou surnom" })} name="name" required maxLength={40} />
                <Select label={t({ ar: "المرحلة", en: "Stage", fr: "Étape" })} name="age" options={kidStages.map((s) => ({ value: s.slug, label: `${t(s.name)} (${s.ages})` }))} />
                <Select label={t({ ar: "لغة الدعم", en: "Support language", fr: "Langue d'appui" })} name="supportLanguage" options={[{ value: "ar", label: "العربية" }, { value: "fr", label: "Français" }]} />
                <Select label={t({ ar: "الوقت اليومي", en: "Daily time limit", fr: "Limite quotidienne" })} name="screenTime" defaultValue="20" options={[10, 15, 20, 30, 45].map((m) => ({ value: String(m), label: `${m} min` }))} />
                <div className="space-y-3 rounded-xl border border-rule bg-panel/60 p-4 text-[14px] sm:col-span-2">
                  <p className="font-semibold">{t({ ar: "الموافقة (بلغة واضحة)", en: "Consent (in plain language)", fr: "Consentement (en clair)" })}</p>
                  <p className="text-[13px] text-muted">
                    {t({
                      ar: "نجمع اسم الطفل الأول ومرحلته وتقدّمه في الدروس فقط. لا إعلانات، لا محادثة مع غرباء، وتسجيل الصوت معطّل. يمكنك سحب الموافقة أو حذف الملف في أي وقت.",
                      en: "We collect only the child's first name, stage and lesson progress. No ads, no chat with strangers, and voice storage is off. You can withdraw consent or delete the profile at any time.",
                      fr: "Nous collectons uniquement le prénom, l'étape et les progrès. Pas de publicité, pas de discussion avec des inconnus, enregistrement vocal désactivé.",
                    })}
                  </p>
                  <label className="flex items-start gap-2"><input type="checkbox" name="consent" className="mt-0.5 size-4 accent-[var(--color-brand)]" />{t({ ar: "أنا الولي القانوني وأوافق على معالجة تقدّم طفلي", en: "I am the legal guardian and consent to processing my child's progress", fr: "Je suis le représentant légal et j'accepte" })}</label>
                  <label className="flex items-start gap-2"><input type="checkbox" name="ai" className="mt-0.5 size-4 accent-[var(--color-brand)]" />{t({ ar: "السماح بالمحادثة المبرمجة الآمنة", en: "Allow safe scripted conversation practice", fr: "Autoriser la conversation scénarisée" })}</label>
                </div>
                <div className="sm:col-span-2"><Submit>{t({ ar: "أنشئ الملف", en: "Create profile", fr: "Créer le profil" })}</Submit></div>
              </form>
            </Panel>
          </div>
        )}
      </Page>
    </ParentShell>
  );
}

const p0 = (name: string) => name.trim().split(/\s+/)[0] ?? name;
