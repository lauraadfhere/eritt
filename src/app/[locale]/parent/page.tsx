import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { Badge, Callout, EmptyState, Field, Page, Panel, Select, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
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

  return (
    <>
      <HeroBanner title={t({ ar: "لوحة الولي", en: "Parent dashboard", fr: "Espace parent" })} description={t({ ar: "تقارير بسيطة بالعربية، وحدود للوقت، وتحكّم كامل في الموافقات.", en: "Simple reports, time limits and full control of consent.", fr: "Des rapports simples, des limites de temps et le contrôle des consentements." })} />
      <Page>
        {sp.child && <Callout tone="info">{t({ ar: "للأطفال دون ١٢ سنة: أنشئ ملف الطفل هنا.", en: "For children under 12: create the child's profile here.", fr: "Pour les moins de 12 ans : créez le profil ici." })}</Callout>}
        {sp.error && <Callout tone="warn">{t({ ar: "أدخل الاسم واختر المرحلة.", en: "Enter a name and choose a stage.", fr: "Saisissez un prénom et une étape." })}</Callout>}

        {children.length === 0 ? (
          <EmptyState>{t({ ar: "لا ملفات أطفال بعد. أنشئ أول ملف أدناه.", en: "No child profiles yet. Create the first one below.", fr: "Aucun profil enfant. Créez-en un ci-dessous." })}</EmptyState>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {children.map((c, i) => {
              const s = summarize(progress[i]);
              const week = progress[i].filter((p) => p.status === "completed" && p.completedAt && Date.now() - new Date(p.completedAt).getTime() < 7 * 86_400_000).length;
              return (
                <Panel
                  key={c.$id}
                  title={c.name}
                  aside={c.accountState === "pending_consent" ? <Badge tone="warn">{t({ ar: "بانتظار موافقتك", en: "Needs your consent", fr: "Consentement requis" })}</Badge> : <Badge tone="brand">{c.cefrCurrent ?? "A1"}</Badge>}
                >
                  <dl className="grid grid-cols-3 gap-3 text-[13px]">
                    <div><dt className="text-muted">{t({ ar: "هذا الأسبوع", en: "This week", fr: "Cette semaine" })}</dt><dd className="text-[20px] font-semibold">{week}</dd></div>
                    <div><dt className="text-muted">{t({ ar: "كل الدروس", en: "All lessons", fr: "Total" })}</dt><dd className="text-[20px] font-semibold">{s.completed}</dd></div>
                    <div><dt className="text-muted">{t({ ar: "الوقت اليومي", en: "Daily limit", fr: "Limite" })}</dt><dd className="text-[20px] font-semibold">{c.screenTimeMinutes ?? 20}′</dd></div>
                  </dl>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <form action={switchProfile}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="profileId" value={c.$id} />
                      <Submit size="sm" variant={c.accountState === "pending_consent" ? "secondary" : "primary"}>{t({ ar: `افتح مساحة ${c.name}`, en: `Open ${c.name}'s space`, fr: `Ouvrir l'espace de ${c.name}` })}</Submit>
                    </form>
                    <Link href={`/parent/children/${c.$id}`} className="inline-flex min-h-8 items-center text-[13px] text-link underline">
                      {t({ ar: "التقرير والإعدادات", en: "Report and settings", fr: "Rapport et réglages" })}
                    </Link>
                  </div>
                </Panel>
              );
            })}
          </div>
        )}

        {children.length < 4 && (
          <Panel title={t({ ar: "أضف ملف طفل", en: "Add a child profile", fr: "Ajouter un enfant" })}>
            <form action={createChild} className="grid gap-5 sm:grid-cols-2">
              <input type="hidden" name="locale" value={locale} />
              <Field label={t({ ar: "الاسم الأول أو لقب", en: "First name or nickname", fr: "Prénom ou surnom" })} name="name" required maxLength={40} />
              <Select label={t({ ar: "المرحلة", en: "Stage", fr: "Étape" })} name="age" options={kidStages.map((s) => ({ value: s.slug, label: `${t(s.name)} (${s.ages})` }))} />
              <Select label={t({ ar: "لغة الدعم", en: "Support language", fr: "Langue d'appui" })} name="supportLanguage" options={[{ value: "ar", label: "العربية" }, { value: "fr", label: "Français" }]} />
              <Select label={t({ ar: "الوقت اليومي", en: "Daily time limit", fr: "Limite quotidienne" })} name="screenTime" defaultValue="20" options={[10, 15, 20, 30, 45].map((m) => ({ value: String(m), label: `${m} min` }))} />
              <div className="space-y-3 border border-rule bg-white p-4 text-[14px] sm:col-span-2">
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
        )}
      </Page>
    </>
  );
}
