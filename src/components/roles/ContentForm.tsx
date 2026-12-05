import { getLocale } from "next-intl/server";
import { Field, Select, Submit, TextArea } from "@/components/ui";
import { localize } from "@/lib/content/types";
import { saveContent } from "@/lib/actions/roles";
import { AGE_STAGES } from "@/lib/learn/taxonomy";
import { tracks } from "@/lib/library";
import type { ContentItem, ContentStatus } from "@/lib/types";

export const STATUS_TONE: Record<ContentStatus, "muted" | "warn" | "danger" | "info" | "brand"> = {
  draft: "muted",
  in_review: "warn",
  changes_requested: "danger",
  approved: "info",
  published: "brand",
  retired: "muted",
};

export const CHECKLIST = [
  { key: "english", label: { ar: "إنجليزية صحيحة وطبيعية", en: "Correct, natural English", fr: "Anglais correct et naturel" } },
  { key: "level", label: { ar: "مفردات مناسبة للمستوى", en: "Level-appropriate vocabulary", fr: "Vocabulaire adapté au niveau" } },
  { key: "objective", label: { ar: "هدف واحد واضح", en: "One clear objective", fr: "Un objectif clair" } },
  { key: "context", label: { ar: "سياق جزائري دون صور نمطية", en: "Algerian context, no stereotypes", fr: "Contexte algérien, sans stéréotypes" } },
  { key: "audio", label: { ar: "صوت واضح ونص مكتوب", en: "Clear audio with transcript", fr: "Audio clair et transcription" } },
  { key: "support", label: { ar: "ملاحظة لغة الدعم مراجَعة", en: "Support-language note checked", fr: "Note de langue d'appui vérifiée" } },
  { key: "answers", label: { ar: "مفتاح الأجوبة كامل", en: "Complete answer key", fr: "Corrigé complet" } },
  { key: "rights", label: { ar: "حقوق الصور والصوت مضمونة", en: "Rights cleared for media", fr: "Droits des médias vérifiés" } },
] as const;

const SKILLS = ["listening", "speaking", "reading", "writing", "vocabulary", "grammar"];

export async function ContentForm({ item, editable }: { item?: ContentItem & { $id: string }; editable: boolean }) {
  const locale = await getLocale();
  const t = localize(locale);
  return (
    <form action={saveContent} className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      {item && <input type="hidden" name="id" value={item.$id} />}
      <fieldset disabled={!editable} className="contents">
        <div className="sm:col-span-2">
          <Field label={t({ ar: "عنوان الدرس (بالإنجليزية)", en: "Lesson title (English)", fr: "Titre (anglais)" })} name="title" required maxLength={160} defaultValue={item?.title} dir="ltr" />
        </div>
        <Select label="CEFR" name="cefr" defaultValue={item?.cefr ?? "A1"} options={["A1", "A2", "B1", "B2", "C1"].map((c) => ({ value: c, label: c }))} />
        <Select label={t({ ar: "المسار", en: "Track", fr: "Filière" })} name="track" defaultValue={item?.track ?? ""} options={[{ value: "", label: "—" }, ...tracks.map((x) => ({ value: x, label: x }))]} />
        <Field label={t({ ar: "السياق المحلي", en: "Local context tag", fr: "Contexte local" })} name="localContext" defaultValue={item?.localContext ?? ""} placeholder="Tram, Constantine" />
        <fieldset>
          <legend className="text-[14px] font-medium">{t({ ar: "المراحل", en: "Age stages", fr: "Âges" })}</legend>
          <div className="mt-2 flex flex-wrap gap-3 text-[13px]">
            {AGE_STAGES.map((s) => (
              <label key={s.slug} className="flex items-center gap-1.5">
                <input type="checkbox" name="ageStages" value={s.slug} defaultChecked={item?.ageStages.includes(s.slug)} className="size-4 accent-[var(--color-brand)]" />
                {t(s.name)}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="sm:col-span-2">
          <legend className="text-[14px] font-medium">{t({ ar: "المهارات", en: "Skills", fr: "Compétences" })}</legend>
          <div className="mt-2 flex flex-wrap gap-3 text-[13px]" lang="en">
            {SKILLS.map((s) => (
              <label key={s} className="flex items-center gap-1.5">
                <input type="checkbox" name="skills" value={s} defaultChecked={item?.skills.includes(s)} className="size-4 accent-[var(--color-brand)]" />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <TextArea label={t({ ar: "أهداف قابلة للقياس (سطر لكل هدف)", en: "Measurable objectives (one per line)", fr: "Objectifs mesurables (un par ligne)" })} name="objectives" rows={3} defaultValue={item?.objectives.join("\n")} dir="ltr" />
        </div>
        <div className="sm:col-span-2">
          <TextArea
            label={t({ ar: "محتوى الدرس: الخطوات الثماني (Markdown)", en: "Lesson body: the eight steps (Markdown)", fr: "Contenu : les huit étapes (Markdown)" })}
            name="body"
            rows={16}
            defaultValue={item?.body ?? "**1 · Warm-up (2 min)** — \n\n**2 · Input (3 min)**\n> **A:** \n> **B:** \n\n**3 · Language focus (2 min)**\n- \n\n**4 · Guided practice (3 min)**\n1.  → **answer**\n\n**5 · Speaking task (2 min)** — \n\n**6 · Output task (2 min)** — \n\n**7 · AI roleplay** — \n\n**8 · Exit check**\n1.  → **answer**\n"}
            dir="ltr"
          />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="text-[14px] font-medium">{t({ ar: "قائمة الجودة (مطلوبة قبل الاعتماد)", en: "Quality checklist (required before approval)", fr: "Liste qualité (obligatoire avant validation)" })}</legend>
          <div className="mt-2 grid gap-2 text-[13px] sm:grid-cols-2">
            {CHECKLIST.map((c) => (
              <label key={c.key} className="flex items-center gap-2">
                <input type="checkbox" name="checklist" value={c.key} defaultChecked={item?.checklist.includes(c.key)} className="size-4 accent-[var(--color-brand)]" />
                {t(c.label)}
              </label>
            ))}
          </div>
        </fieldset>
        {editable && (
          <div className="sm:col-span-2">
            <Submit>{t({ ar: "احفظ المسودة", en: "Save draft", fr: "Enregistrer le brouillon" })}</Submit>
          </div>
        )}
      </fieldset>
    </form>
  );
}
