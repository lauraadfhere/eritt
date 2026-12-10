import type { Metadata } from "next";
import { Keyboard, PenLine, ScanText, SpellCheck, Timer, Wand2 } from "lucide-react";
import { Badge, Page } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { PalarilStudio } from "@/components/palaril/PalarilStudio";
import { getSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { TYPING_PROMPTS, WRITE_SETS } from "@/lib/palaril/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/palaril">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "PALARIL — " + localize(locale)({ ar: "الكاتب الذكي", en: "Smart writer", fr: "Écrivain intelligent" }),
    robots: { index: false },
  };
}

export default async function PalarilPage({ params }: PageProps<"/[locale]/palaril">) {
  const { locale } = await params;
  const t = localize(locale);
  const session = await getSession();
  const level = session?.active.cefrCurrent ?? "A1";
  const loc = locale === "ar" || locale === "fr" ? locale : "en";

  const labels = {
    pcTab: t({ ar: "كتابة بالحاسوب", en: "PC writing", fr: "Clavier" }),
    handTab: t({ ar: "كتابة باليد", en: "Handwriting", fr: "Manuscrite" }),
    copyDrill: t({ ar: "تمرين النسخ", en: "Copy drill", fr: "Copie" }),
    freeDrill: t({ ar: "كتابة حرة", en: "Free writing", fr: "Écriture libre" }),
    prev: t({ ar: "السابق", en: "Previous", fr: "Précédent" }),
    next: t({ ar: "التالي", en: "Next", fr: "Suivant" }),
    targetSentence: t({ ar: "انُسخ هذه الجملة", en: "Copy this sentence", fr: "Copiez cette phrase" }),
    freeHint: t({ ar: "اكتب أي شيء بالإنجليزية — المدقق الذكي سيجد أخطاءك ويشرحها لك.", en: "Write anything in English — the smart checker will find and explain your mistakes.", fr: "Écrivez ce que vous voulez — le correcteur expliquera vos erreurs." }),
    copyPlaceholder: t({ ar: "اكتب الجملة هنا بأسرع ما يمكن…", en: "Type the sentence here as fast as you can…", fr: "Tapez la phrase le plus vite possible…" }),
    freePlaceholder: t({ ar: "اكتب فقرة قصيرة عن يومك…", en: "Write a short paragraph about your day…", fr: "Écrivez un court paragraphe…" }),
    wpm: t({ ar: "كلمة/دقيقة", en: "WPM", fr: "MPM" }),
    accuracy: t({ ar: "الدقة", en: "Accuracy", fr: "Précision" }),
    done: t({ ar: "اكتمل", en: "Done", fr: "Terminé" }),
    smartCheck: t({ ar: "الفحص الذكي", en: "Smart check", fr: "Vérif. intelligente" }),
    typed: t({ ar: "تمت الكتابة", en: "Typed", fr: "Tapé" }),
    improve: t({ ar: "حسّن كتابتي", en: "Improve my writing", fr: "Améliorer mon texte" }),
    simpler: t({ ar: "نسخة أبسط (A1–A2)", en: "Simpler (A1–A2)", fr: "Plus simple (A1–A2)" }),
    richer: t({ ar: "نسخة أغنى (B1–B2)", en: "Richer (B1–B2)", fr: "Plus riche (B1–B2)" }),
    corrected: t({ ar: "النسخة المصححة", en: "Corrected version", fr: "Version corrigée" }),
    bestWpm: t({ ar: "أفضل سرعة", en: "Best WPM", fr: "Record" }),
    bestAcc: t({ ar: "أفضل دقة", en: "Best accuracy", fr: "Précision" }),
    checks: t({ ar: "الفحوص", en: "Checks", fr: "Vérifs" }),
    copyThis: t({ ar: "اكتب هذا بيدك", en: "Write this by hand", fr: "Écrivez à la main" }),
    canvasLabel: t({ ar: "لوحة الكتابة اليدوية", en: "Handwriting pad", fr: "Tablette d'écriture" }),
    detect: t({ ar: "اقرأ خطّي", en: "Read my writing", fr: "Lire mon écriture" }),
    undo: t({ ar: "تراجع", en: "Undo", fr: "Annuler" }),
    clear: t({ ar: "مسح", en: "Clear", fr: "Effacer" }),
    inkHint: t({ ar: "استخدم الفأرة أو القلم أو إصبعك", en: "Use mouse, pen or finger", fr: "Souris, stylet ou doigt" }),
    aiRead: t({ ar: "قرأ الذكاء الاصطناعي", en: "AI read", fr: "L'IA a lu" }),
    match: t({ ar: "مطابق", en: "Match", fr: "Correct" }),
    noMatch: t({ ar: "راجع الإملاء", en: "Check spelling", fr: "Vérifiez l'orthographe" }),
    target: t({ ar: "الهدف", en: "Target", fr: "Cible" }),
  };

  const features = [
    { icon: Timer, title: t({ ar: "قياس سرعة الكتابة", en: "Writing speed", fr: "Vitesse d'écriture" }), desc: t({ ar: "كلمة في الدقيقة ودقة حية أثناء نسخ الجمل.", en: "Live words-per-minute and accuracy while you copy.", fr: "MPM et précision en direct pendant la copie." }) },
    { icon: SpellCheck, title: t({ ar: "مدقق قواعد ذكي", en: "Smart grammar check", fr: "Grammaire intelligente" }), desc: t({ ar: "NVIDIA Nemotron يجد الأخطاء ويشرح القاعدة — لا مجرد تصحيح.", en: "NVIDIA Nemotron finds errors and explains the rule — not just a fix.", fr: "NVIDIA Nemotron explique la règle, pas seulement la correction." }) },
    { icon: PenLine, title: t({ ar: "كتابة يدوية", en: "Handwriting", fr: "Manuscrit" }), desc: t({ ar: "ارسم الحروف على اللوحة — نسخة رقمية من القلم والورقة.", en: "Draw letters on the pad — a digital pen and paper.", fr: "Tracez les lettres — un stylo et papier numériques." }) },
    { icon: ScanText, title: t({ ar: "كشف الخط بالذكاء", en: "AI ink detection", fr: "Détection IA" }), desc: t({ ar: "نموذج رؤية يقرأ خط يدك ويقارنه بالهدف.", en: "A vision model reads your handwriting against the target.", fr: "Un modèle visuel lit votre écriture face à la cible." }) },
  ];

  return (
    <LearnShell active="/palaril">
      <section className="border-b border-rule bg-sun">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center sm:px-6 sm:py-14">
          <div className="mb-4"><Badge tone="brand">PALARIL · NVIDIA Nemotron</Badge></div>
          <h1 className="font-display text-[clamp(1.9rem,5vw,3rem)] font-black leading-tight tracking-tight text-ink">
            {t({ ar: "اكتب أسرع. اكتب أصح.", en: "Write faster. Write it right.", fr: "Écrivez vite. Écrivez juste." })}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/70">
            {t({
              ar: "صالة كتابة متكاملة: قياس السرعة، مدقق قواعد ذكي، ولوحة خط يدوي يقرأها الذكاء الاصطناعي.",
              en: "A complete writing gym: speed tracking, a smart grammar checker, and a handwriting pad the AI can actually read.",
              fr: "Une salle d'écriture complète : suivi de vitesse, correcteur intelligent et tablette manuscrite lue par l'IA.",
            })}
          </p>
        </div>
      </section>

      <Page>
        {/* Feature cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-rule bg-white p-5 shadow-sm">
              <span className="mb-3 grid size-11 place-items-center rounded-xl bg-sun"><f.icon className="size-5 text-ink" aria-hidden /></span>
              <p className="text-[14px] font-black tracking-tight text-ink">{f.title}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* The studio */}
        <section id="studio" className="scroll-mt-24">
          <h2 className="mb-4 flex items-center gap-2 text-[18px] font-black tracking-tight text-ink">
            <Wand2 className="size-5 text-link" aria-hidden />
            {t({ ar: "غرفة الكتابة", en: "Writing room", fr: "Salle d'écriture" })}
          </h2>
          <PalarilStudio prompts={TYPING_PROMPTS} sets={WRITE_SETS.map((s) => ({ id: s.id, title: t(s.title), words: s.words }))} level={level} locale={loc} labels={labels} />
          <p className="mt-3 text-[12px] text-muted">
            {t({
              ar: "نصك المكتوب وصورة خط يدك يُرسلان إلى NVIDIA Nemotron للتصحيح — ولا تُخزّن التسجيلات أو الصور.",
              en: "Your typed text and handwriting image go to NVIDIA Nemotron for checking — recordings and images are never stored.",
              fr: "Votre texte et l'image de votre écriture partent vers NVIDIA Nemotron — rien n'est stocké.",
            })}
          </p>
        </section>
      </Page>
    </LearnShell>
  );
}
