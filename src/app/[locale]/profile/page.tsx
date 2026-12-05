import type { Metadata } from "next";
import { Badge, Callout, DataTable, Field, Page, Panel, Select, Submit, TextArea } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { requireSession } from "@/lib/session";
import { localize, pick } from "@/lib/content/types";
import { removeAvatar, uploadAvatar } from "@/lib/actions/avatar";
import { applyForRole, joinClass, requestData, updateProfile } from "@/lib/actions/learn";
import { AGE_STAGES, GOALS, MODES, WILAYAS } from "@/lib/learn/taxonomy";
import { APPLICABLE_ROLES, ROLES } from "@/lib/rbac";
import { Query, list } from "@/lib/db";
import type { ClassRow, DataRequest, RoleRequest } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/profile">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "ملفي", en: "My profile", fr: "Mon profil" }) };
}

const Check = ({ name, label, checked }: { name: string; label: string; checked: boolean }) => (
  <label className="flex items-start gap-2 text-[14px]">
    <input type="checkbox" name={name} defaultChecked={checked} className="mt-0.5 size-4 accent-[var(--color-brand)]" />
    {label}
  </label>
);

export default async function ProfilePage({ params, searchParams }: PageProps<"/[locale]/profile">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requireSession();
  const p = session.active;
  const own = p.$id === session.profile.$id;
  const [classes, requests, dataReqs] = await Promise.all([
    list<ClassRow>("classes", [Query.contains("learnerIds", p.$id), Query.limit(10)]),
    list<RoleRequest>("role_requests", [Query.equal("userId", session.user.id), Query.orderDesc("$createdAt"), Query.limit(10)]),
    list<DataRequest>("data_requests", [Query.equal("userId", session.user.id), Query.orderDesc("$createdAt"), Query.limit(10)]),
  ]);
  const stages = own ? AGE_STAGES.filter((s) => s.slug !== "little" && s.slug !== "explorer") : AGE_STAGES;
  const avatarNotice = (
    {
      saved: { tone: "success", text: t({ ar: "حُدّثت صورتك.", en: "Profile picture updated.", fr: "Photo mise à jour." }) },
      removed: { tone: "success", text: t({ ar: "أُزيلت الصورة — عدت للأحرف الافتراضية.", en: "Picture removed — back to the initials avatar.", fr: "Photo supprimée — retour aux initiales." }) },
      invalid: { tone: "warn", text: t({ ar: "صورة PNG أو JPG أو WebP أقل من ٢ ميغابايت.", en: "Use a PNG, JPG or WebP image under 2 MB.", fr: "PNG, JPG ou WebP de moins de 2 Mo." }) },
      empty: { tone: "warn", text: t({ ar: "اختر صورة أولاً.", en: "Choose an image first.", fr: "Choisissez une image d'abord." }) },
    } as Record<string, { tone: "success" | "warn"; text: string }>
  )[String(sp.avatar ?? "")];

  const notice = (
    {
      saved: t({ ar: "حُفظت التغييرات.", en: "Changes saved.", fr: "Modifications enregistrées." }),
      joined: t({ ar: "انضممت إلى القسم.", en: "You joined the class.", fr: "Vous avez rejoint la classe." }),
      notfound: t({ ar: "لا يوجد قسم بهذا الرمز.", en: "No class has this code.", fr: "Aucune classe avec ce code." }),
      requested: t({ ar: "أُرسل طلبك. سنراجعه ونخبرك.", en: "Request sent. We will review it and let you know.", fr: "Demande envoyée." }),
      export: t({ ar: "سجّلنا طلب التصدير. يمكنك أيضاً تنزيل نسخة فورية أدناه.", en: "Export request recorded. You can also download an instant copy below.", fr: "Demande d'export enregistrée." }),
      delete: t({ ar: "سجّلنا طلب الحذف. سيُعالج خلال ٣٠ يوماً ويمكنك إلغاؤه بمراسلة الدعم.", en: "Deletion request recorded. It is processed within 30 days; contact support to cancel.", fr: "Demande de suppression enregistrée (30 jours)." }),
    } as Record<string, string>
  )[String(sp.saved ? "saved" : sp.class ?? sp.role ?? sp.data ?? "")];

  return (
    <>
      <HeroBanner title={p.name} description={`${session.user.email} · ${session.user.roles.map((r) => pick(locale, ROLES[r].name)).join(" · ")}`} />
      <LearnShell active="/profile">
      <Page>
        {avatarNotice && <Callout tone={avatarNotice.tone}>{avatarNotice.text}</Callout>}
        {notice && <Callout tone={sp.class === "notfound" ? "warn" : "success"}>{notice}</Callout>}

        <Panel title={t({ ar: "صورة الملف", en: "Profile picture", fr: "Photo de profil" })}>
          <div className="flex flex-wrap items-center gap-5">
            <div className="shrink-0 text-center">
              <Avatar name={p.name} fileId={p.avatarFileId} size="xl" className="mx-auto" />
              <p className="mt-2.5 max-w-40 truncate font-display text-[15px] font-bold text-ink">{p.name}</p>
              <p className="max-w-40 truncate text-[12px] text-muted" dir="ltr">{session.user.email}</p>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] text-muted">
                {t({
                  ar: "PNG أو JPG أو WebP حتى ٢ ميغابايت — تظهر في لوحتك وشهاداتك وأقسامك. بدونها نعرض حرفيك.",
                  en: "PNG, JPG or WebP up to 2 MB — shown on your dashboard, certificates and classes. Without it we show your initials.",
                  fr: "PNG, JPG ou WebP jusqu'à 2 Mo — affichée sur votre tableau, certificats et classes.",
                })}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <form action={uploadAvatar} className="flex flex-wrap items-center gap-3">
                  <input type="hidden" name="locale" value={locale} />
                  <input
                    type="file"
                    name="avatar"
                    accept="image/png,image/jpeg,image/webp"
                    required
                    className="max-w-60 text-[13px] file:me-3 file:rounded-md file:border-0 file:bg-panel file:px-3.5 file:py-2 file:text-[13px] file:font-semibold file:text-ink hover:file:bg-sun"
                  />
                  <Submit size="sm">{t({ ar: "ارفع الصورة", en: "Upload", fr: "Téléverser" })}</Submit>
                </form>
                {p.avatarFileId && (
                  <form action={removeAvatar}>
                    <input type="hidden" name="locale" value={locale} />
                    <Submit variant="danger" size="sm">{t({ ar: "أزل الصورة", en: "Remove", fr: "Supprimer" })}</Submit>
                  </form>
                )}
              </div>
            </div>
          </div>
        </Panel>

        <Panel title={t({ ar: "إعدادات التعلّم", en: "Learning settings", fr: "Réglages d'apprentissage" })}>
          <form action={updateProfile} className="grid gap-5 sm:grid-cols-2">
            <input type="hidden" name="locale" value={locale} />
            <Field label={t({ ar: "الاسم", en: "Name", fr: "Nom" })} name="name" defaultValue={p.name} maxLength={80} />
            <Select label={t({ ar: "المرحلة العمرية", en: "Age stage", fr: "Tranche d'âge" })} name="age" defaultValue={p.ageStage ?? ""} options={stages.map((s) => ({ value: s.slug, label: `${t(s.name)} (${s.ages})` }))} />
            <Select label={t({ ar: "طريقة التعلّم", en: "Learning mode", fr: "Mode" })} name="mode" defaultValue={p.mode ?? ""} options={MODES.map((m) => ({ value: m.slug, label: t(m.name) }))} />
            <Select label={t({ ar: "الهدف", en: "Goal", fr: "Objectif" })} name="goal" defaultValue={p.goal ?? ""} options={GOALS.map((g) => ({ value: g.slug, label: t(g.name) }))} />
            <Field label={t({ ar: "المهنة", en: "Job or trade", fr: "Métier" })} name="profession" defaultValue={p.profession ?? ""} />
            <Select label={t({ ar: "الولاية", en: "Wilaya", fr: "Wilaya" })} name="wilaya" defaultValue={p.wilaya ?? ""} options={[{ value: "", label: "—" }, ...WILAYAS.map((w) => ({ value: w, label: w }))]} />
            <Select label={t({ ar: "لغة الدعم", en: "Support language", fr: "Langue d'appui" })} name="supportLanguage" defaultValue={p.supportLanguage ?? "ar"} options={[{ value: "ar", label: "العربية" }, { value: "fr", label: "Français" }]} />
            <Select label={t({ ar: "الهدف اليومي", en: "Daily goal", fr: "Objectif quotidien" })} name="minutes" defaultValue={String(p.dailyMinutes ?? 10)} options={[5, 10, 15, 20, 30, 45].map((m) => ({ value: String(m), label: `${m} min` }))} />
            <fieldset className="space-y-2 sm:col-span-2">
              <legend className="mb-2 text-[14px] font-medium">{t({ ar: "الخصوصية والموافقات", en: "Privacy and consent", fr: "Confidentialité et consentements" })}</legend>
              <Check name="lowData" checked={p.lowData} label={t({ ar: "وضع البيانات المنخفضة وصوت أبطأ", en: "Low-data mode and slower audio", fr: "Mode données réduites et audio plus lent" })} />
              <Check name="consentVoice" checked={p.consentVoice} label={t({ ar: "أوافق على حفظ تسجيلاتي الصوتية (معطّل افتراضياً)", en: "I agree to store my voice recordings (off by default)", fr: "J'accepte la conservation de mes enregistrements (désactivé par défaut)" })} />
              <Check name="consentMarketing" checked={p.consentMarketing} label={t({ ar: "أرسلوا لي أخباراً وعروضاً", en: "Send me news and offers", fr: "Recevoir les actualités et offres" })} />
            </fieldset>
            <div className="sm:col-span-2">
              <Submit>{t({ ar: "احفظ", en: "Save", fr: "Enregistrer" })}</Submit>
            </div>
          </form>
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <div id="class" className="scroll-mt-36">
            <Panel title={t({ ar: "أقسامي", en: "My classes", fr: "Mes classes" })}>
              {classes.length > 0 && (
                <ul className="mb-4 space-y-1 text-[14px]">
                  {classes.map((c) => (
                    <li key={c.$id} className="flex items-center gap-2">
                      {c.name} {c.level && <Badge tone="info">{c.level}</Badge>} {c.archived && <Badge>{t({ ar: "مؤرشف", en: "Archived", fr: "Archivée" })}</Badge>}
                    </li>
                  ))}
                </ul>
              )}
              <form action={joinClass} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="locale" value={locale} />
                <div className="min-w-48 flex-1">
                  <Field label={t({ ar: "رمز القسم من أستاذك", en: "Class code from your teacher", fr: "Code de classe" })} name="code" required dir="ltr" autoComplete="off" maxLength={12} />
                </div>
                <Submit variant="dark">{t({ ar: "انضم", en: "Join", fr: "Rejoindre" })}</Submit>
              </form>
            </Panel>
          </div>

          {own && (
            <Panel title={t({ ar: "أدوار أخرى", en: "Other roles", fr: "Autres rôles" })}>
              <p className="mb-4 text-[14px] text-muted">{t({ ar: "هل أنت ولي أمر أو أستاذ أو مؤلف محتوى؟ قدّم طلباً، وسيراجعه فريقنا.", en: "Are you a parent, teacher or content author? Apply, and our team will review it.", fr: "Parent, enseignant ou auteur ? Faites une demande." })}</p>
              <form action={applyForRole} className="space-y-4">
                <input type="hidden" name="locale" value={locale} />
                <Select label={t({ ar: "الدور", en: "Role", fr: "Rôle" })} name="role" options={APPLICABLE_ROLES.filter((r) => !session.user.roles.includes(r)).map((r) => ({ value: r, label: pick(locale, ROLES[r].name) }))} />
                <TextArea label={t({ ar: "عرّف بنفسك (المؤسسة، الخبرة، رابط…)", en: "About you (institution, experience, link…)", fr: "Présentez-vous (établissement, expérience…)" })} name="evidence" rows={3} />
                <Submit variant="dark" size="sm">{t({ ar: "أرسل الطلب", en: "Send application", fr: "Envoyer" })}</Submit>
              </form>
              {requests.length > 0 && (
                <ul className="mt-4 space-y-1 text-[13px]">
                  {requests.map((r) => (
                    <li key={r.$id}>
                      {pick(locale, ROLES[r.role as keyof typeof ROLES]?.name ?? { ar: r.role, en: r.role })} · <Badge tone={r.status === "approved" ? "brand" : r.status === "rejected" ? "danger" : "warn"}>{r.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
        </div>

        {own && (
          <Panel title={t({ ar: "بياناتي", en: "My data", fr: "Mes données" })}>
            <p className="text-[14px] text-muted">{t({ ar: "يمكنك تنزيل نسخة من بياناتك في أي وقت، أو طلب حذف حسابك وملفات أطفالك.", en: "You can download a copy of your data at any time, or ask us to delete your account and your children's profiles.", fr: "Téléchargez vos données à tout moment ou demandez la suppression de votre compte." })}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="/api/me/export" className="inline-flex min-h-10 items-center bg-chrome px-5 text-[14px] font-semibold text-white hover:bg-[#292929]" download>
                {t({ ar: "نزّل بياناتي (JSON)", en: "Download my data (JSON)", fr: "Télécharger mes données (JSON)" })}
              </a>
              <form action={requestData}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="kind" value="delete" />
                <Submit variant="danger">{t({ ar: "اطلب حذف حسابي", en: "Request account deletion", fr: "Demander la suppression" })}</Submit>
              </form>
            </div>
            {dataReqs.length > 0 && (
              <div className="mt-5">
                <DataTable columns={[t({ ar: "الطلب", en: "Request", fr: "Demande" }), t({ ar: "الحالة", en: "Status", fr: "Statut" }), t({ ar: "التاريخ", en: "Date", fr: "Date" })]} rows={dataReqs.map((d) => [d.kind, d.status, new Date(d.$createdAt).toLocaleDateString(locale)])} />
              </div>
            )}
          </Panel>
        )}
      </Page>
      </LearnShell>
    </>
  );
}
