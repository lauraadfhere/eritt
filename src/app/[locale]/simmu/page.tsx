import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import {
  AudioLines, AudioWaveform, Blocks, ChevronRight, CircleCheck, CirclePlay,
  Clapperboard, Clock3, Ear, Eye, Flame, Link2, Lock, MapPinned, Mic, Music4,
  RotateCcw, Scale, Sparkles, Target,
} from "lucide-react";
import { Badge, Page } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { SimmuStudio } from "@/components/simmu/SimmuStudio";
import { getSession } from "@/lib/session";
import { localize, type Localized } from "@/lib/content/types";
import { MINIMAL_PAIRS, SHADOW_SET, SOUND_CATEGORIES, SOUND_JOURNEY, TODAY, WEEKLY_GOAL_MIN } from "@/lib/simmu/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/simmu">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "SimmuAI — " + localize(locale)({ ar: "تدريب الصوت", en: "Speech training", fr: "Entraînement vocal" }),
    robots: { index: false },
  };
}

const CAT_ICONS = {
  wave: AudioWaveform,
  blocks: Blocks,
  compare: Scale,
  target: Target,
  music: Music4,
  link: Link2,
  chart: AudioLines,
  spark: Sparkles,
} as const;

// Journey unlock by CEFR level — stages open progressively, not arbitrarily.
const stageStatus = (order: number, level: string): "mastered" | "progress" | "open" | "locked" => {
  const idx = { A1: 2, A2: 4, B1: 6, B2: 7, C1: 8, C2: 8 }[level] ?? 2;
  if (order < idx) return "mastered";
  if (order === idx) return "progress";
  if (order <= idx + 1) return "open";
  return "locked";
};

export default async function SimmuPage({ params, searchParams }: PageProps<"/[locale]/simmu">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const level = session?.active.cefrCurrent ?? "A1";
  const loc = locale === "ar" || locale === "fr" ? locale : "en";

  const cats = SOUND_CATEGORIES.map((c) => ({
    slug: c.slug,
    label: t(c.title),
    minutes: c.minutes,
    phrases: c.phrases.map((ph) => ({ id: ph.id, text: ph.text, hint: t(ph.hint) })),
  }));

  const shadow = {
    title: t(SHADOW_SET.title),
    meta: `${t(SHADOW_SET.accent)} · ${SHADOW_SET.level} · ~${SHADOW_SET.minutes} min`,
    videoUrl: SHADOW_SET.videoUrl,
    phrases: SHADOW_SET.phrases.map((ph) => ({ id: ph.id, text: ph.text, hint: t(ph.hint) })),
  };

  const L = (v: Localized) => t(v);
  const labels = {
    shadowTab: t({ ar: "استوديو الفيديو", en: "Video studio", fr: "Studio vidéo" }),
    earTab: t({ ar: "اختبار الأذن", en: "Ear test", fr: "Test d'écoute" }),
    earTitle: t({ ar: "درّب أذنك", en: "Train your ear", fr: "Entraînez votre oreille" }),
    earSub: t({ ar: "استمع واختر الكلمة التي سمعتها:", en: "Listen and pick the word you heard:", fr: "Écoutez et choisissez le mot entendu :" }),
    earListen: t({ ar: "استمع", en: "Play word", fr: "Écouter" }),
    earScore: t({ ar: "النتيجة", en: "Score", fr: "Score" }),
    target: t({ ar: "العبارة المستهدفة", en: "Target phrase", fr: "Phrase cible" }),
    phrase: t({ ar: "عبارة", en: "Phrase", fr: "Phrase" }),
    prev: t({ ar: "السابق", en: "Previous", fr: "Précédent" }),
    next: t({ ar: "التالي", en: "Next", fr: "Suivant" }),
    listen: t({ ar: "استمع", en: "Listen", fr: "Écouter" }),
    slow: t({ ar: "ببطء", en: "Slow", fr: "Lent" }),
    record: t({ ar: "سجّل", en: "Record", fr: "Enregistrer" }),
    stop: t({ ar: "إيقاف", en: "Stop", fr: "Arrêter" }),
    listening: t({ ar: "أستمع إليك…", en: "Listening…", fr: "Écoute…" }),
    youSaid: t({ ar: "ما قلته", en: "You said", fr: "Vous avez dit" }),
    playMine: t({ ar: "تسجيلي", en: "My recording", fr: "Mon enregistrement" }),
    compare: t({ ar: "قارن", en: "Compare A/B", fr: "Comparer A/B" }),
    del: t({ ar: "حذف التسجيل", en: "Delete recording", fr: "Supprimer" }),
    micDenied: t({
      ar: "الميكروفون غير مسموح. فعّل الإذن من إعدادات المتصفح — يمكنك مواصلة التدريب بالاستماع فقط.",
      en: "Microphone access was denied. Enable it in your browser settings — you can keep practising by listening only.",
      fr: "Micro refusé. Activez-le dans les réglages du navigateur — vous pouvez continuer en écoute seule.",
    }),
    analyzing: t({ ar: "يحلّل المدرّب محاولتك…", en: "The coach is analysing your attempt…", fr: "Le coach analyse votre essai…" }),
    coachTitle: t({ ar: "ملاحظات المدرّب", en: "Coach feedback", fr: "Retour du coach" }),
    coachIdle: t({
      ar: "سجّل العبارة ليخبرك المدرّب بما فهمَه، ونقطة تحسين واحدة، وخطوتك التالية — مدعوم بـ NVIDIA Nemotron.",
      en: "Record the phrase and the coach will tell you what it understood, one thing to improve, and your next step — powered by NVIDIA Nemotron.",
      fr: "Enregistrez la phrase : le coach dira ce qu'il a compris, un point à améliorer et l'étape suivante — propulsé par NVIDIA Nemotron.",
    }),
    focus: t({ ar: "ركّز على", en: "Focus on", fr: "Concentrez-vous sur" }),
    retry: t({ ar: "حاول مجددًا", en: "Try again", fr: "Réessayer" }),
    sessionCoach: t({ ar: "ملخّص المدرّب للجلسة", en: "AI session summary", fr: "Bilan IA de la séance" }),
    snapshot: t({ ar: "لمحة تقدّمك", en: "Your progress", fr: "Vos progrès" }),
    stIdle: t({ ar: "جاهز", en: "Ready", fr: "Prêt" }),
    stRecording: t({ ar: "يسجّل…", en: "Recording…", fr: "Enregistrement…" }),
    stRecorded: t({ ar: "تم التسجيل", en: "Recorded", fr: "Enregistré" }),
    stProcessing: t({ ar: "يحلّل…", en: "Analysing…", fr: "Analyse…" }),
    stFeedback: t({ ar: "الملاحظات جاهزة", en: "Feedback ready", fr: "Retour prêt" }),
    stMicError: t({ ar: "ميكروفون مرفوض", en: "Mic denied", fr: "Micro refusé" }),
    stMinutes: t({ ar: "دقائق التدريب", en: "Practice minutes", fr: "Minutes" }),
    stAttempts: t({ ar: "المحاولات", en: "Attempts", fr: "Essais" }),
    stBest: t({ ar: "أفضل نتيجة", en: "Best score", fr: "Meilleur" }),
    stDone: t({ ar: "عبارات متقنة", en: "Phrases done", fr: "Phrases faites" }),
  };

  const initialCat = typeof sp.cat === "string" ? sp.cat : undefined;

  return (
    <LearnShell active="/simmu">
      {/* Header — Train your ear. Strengthen your voice. */}
      <section className="border-b border-rule bg-sun">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center sm:px-6 sm:py-14">
          <div className="mb-4"><Badge tone="brand">SimmuAI · NVIDIA Nemotron</Badge></div>
          <h1 className="font-display text-[clamp(1.9rem,5vw,3rem)] font-black leading-tight tracking-tight text-ink">
            {t({ ar: "درّب أذنك. قوِّ صوتك.", en: "Train your ear. Strengthen your voice.", fr: "Entraînez votre oreille. Renforcez votre voix." })}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/70">
            {t({
              ar: "استمع، لاحظ، قلّد، قارن، ثم أعد المحاولة — حلقة تدريب صوتي موجّهة بالذكاء الاصطناعي، خطوة بخطوة.",
              en: "Listen, notice, imitate, compare, then retry — an AI-guided speaking loop, one step at a time.",
              fr: "Écoutez, observez, imitez, comparez, réessayez — une boucle guidée par l'IA, pas à pas.",
            })}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[13px] font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-ink/10">
              <MapPinned className="size-4" aria-hidden />{t({ ar: "المستوى", en: "Level", fr: "Niveau" })} {level}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 ring-1 ring-ink/10">
              <Clock3 className="size-4" aria-hidden />{t({ ar: `الهدف الأسبوعي: ${WEEKLY_GOAL_MIN} دقيقة`, en: `Weekly goal: ${WEEKLY_GOAL_MIN} min`, fr: `Objectif : ${WEEKLY_GOAL_MIN} min` })}
            </span>
            <a href="#studio" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-sun shadow-sm transition hover:bg-[#2a2a2a]">
              {t({ ar: "ابدأ التدريب", en: "Start training", fr: "Commencer" })}
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      <Page>
        {/* Section 0 — the training loop */}
        <section className="mb-10">
          <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink/50">
              {t({ ar: "حلقة التدريب — كل محاولة", en: "The training loop — every attempt", fr: "La boucle — chaque essai" })}
            </p>
            <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {([
                [Eye, t({ ar: "شاهد", en: "Watch", fr: "Regarder" }), t({ ar: "فيديو قصير لحركة الفم", en: "Short mouth-movement video", fr: "Vidéo des mouvements" })],
                [Ear, t({ ar: "استمع", en: "Listen", fr: "Écouter" }), t({ ar: "سرعة عادية ثم بطيئة", en: "Normal speed, then slow", fr: "Vitesse normale puis lente" })],
                [Mic, t({ ar: "قلّد", en: "Imitate", fr: "Imiter" }), t({ ar: "سجّل نفسك بصوتك", en: "Record yourself aloud", fr: "Enregistrez-vous" })],
                [Scale, t({ ar: "قارن", en: "Compare", fr: "Comparer" }), t({ ar: "نقاط + ملاحظات الذكاء", en: "Score + AI feedback", fr: "Score + retour IA" })],
                [RotateCcw, t({ ar: "أعد", en: "Repeat", fr: "Répéter" }), t({ ar: "أعد المحاولة حتى الإتقان", en: "Retry until it lands", fr: "Réessayer" })],
              ] as const).map(([Icon, step, note], i) => (
                <li key={i} className="relative flex flex-col items-center gap-2 rounded-xl bg-panel/50 px-3 py-4 text-center">
                  <span className="absolute top-2 start-3 font-mono text-[10px] font-black text-ink/30">{i + 1}</span>
                  <span className="grid size-10 place-items-center rounded-full bg-sun text-ink shadow-sm">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <p className="text-[13px] font-black text-ink">{step}</p>
                  <p className="text-[11px] leading-snug text-ink/55">{note}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section 1 — Sound journey */}
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-2 text-[18px] font-black tracking-tight text-ink">
            <Flame className="size-5 text-link" aria-hidden />
            {t({ ar: "رحلتك الصوتية", en: "Your sound journey", fr: "Votre parcours sonore" })}
          </h2>
          <ol className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {SOUND_JOURNEY.map((st, i) => {
              const status = stageStatus(st.order, level);
              const done = status === "mastered";
              const current = status === "progress";
              const locked = status === "locked";
              return (
                <li key={st.slug} className="flex shrink-0 items-center gap-3">
                  <div className={`flex w-44 flex-col gap-2 rounded-xl border p-3.5 ${current ? "border-ink bg-ink text-sun shadow-md" : done ? "border-link/40 bg-link/5" : locked ? "border-rule bg-white opacity-50" : "border-rule bg-white"}`}>
                    <span className="flex items-center justify-between text-[11px] font-bold">
                      <span className={current ? "text-sun/70" : "text-muted"}>{i + 1}/8</span>
                      {done ? <CircleCheck className="size-4 text-link" aria-hidden /> : locked ? <Lock className="size-3.5" aria-hidden /> : current ? <CirclePlay className="size-4" aria-hidden /> : <span className="size-3.5 rounded-full border-2 border-current opacity-40" />}
                    </span>
                    <span className={`text-[13px] font-bold leading-snug ${current ? "text-sun" : done ? "text-ink" : "text-ink/80"}`}>{t(st.title)}</span>
                  </div>
                  {i < SOUND_JOURNEY.length - 1 && <ChevronRight className="size-4 shrink-0 text-ink/25 rtl:rotate-180" aria-hidden />}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Section 2 — Sound categories */}
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-2 text-[18px] font-black tracking-tight text-ink">
            <Ear className="size-5 text-link" aria-hidden />
            {t({ ar: "فئات الصوت", en: "Sound categories", fr: "Catégories de sons" })}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SOUND_CATEGORIES.map((c) => {
              const Icon = CAT_ICONS[c.icon];
              return (
                <Link key={c.slug} href={`/simmu?cat=${c.slug}#studio`}
                  className="group flex flex-col rounded-2xl border border-rule bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-md">
                  <span className="mb-3 grid size-11 place-items-center rounded-xl bg-sun transition group-hover:scale-105">
                    <Icon className="size-5 text-ink" aria-hidden />
                  </span>
                  <span className="text-[15px] font-black tracking-tight text-ink">{t(c.title)}</span>
                  <span className="mt-1 flex-1 text-[12px] leading-relaxed text-muted">{t(c.desc)}</span>
                  <span className="mt-3 flex items-center justify-between text-[12px] font-bold text-link">
                    {t({ ar: `~${c.minutes} دقائق · ${c.phrases.length} عبارات`, en: `~${c.minutes} min · ${c.phrases.length} phrases`, fr: `~${c.minutes} min · ${c.phrases.length} phrases` })}
                    <ChevronRight className="size-4 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Section 3 + 4 — Today's practice & video shadowing */}
        <div className="mb-10 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-2xl border border-rule bg-white p-6 shadow-sm">
            <h2 className="mb-1 flex items-center gap-2 text-[18px] font-black tracking-tight text-ink">
              <Target className="size-5 text-link" aria-hidden />
              {t({ ar: "تدريب اليوم", en: "Today's practice", fr: "Entraînement du jour" })}
            </h2>
            <p className="mb-4 text-[13px] text-muted">{t({ ar: "مقترح بناءً على أدائك الأخير ومهاراتك المستحقة.", en: "Suggested from your recent performance and skills due for review.", fr: "Suggéré d'après vos performances récentes et révisions dues." })}</p>
            <ul className="space-y-3">
              {TODAY.map((item) => (
                <li key={item.cat}>
                  <Link href={`/simmu?cat=${item.cat}#studio`} className="group flex items-start gap-3.5 rounded-xl border border-rule p-4 transition hover:border-ink/30 hover:bg-panel/50">
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-sun"><CirclePlay className="size-4.5 text-ink" aria-hidden /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-bold text-ink group-hover:text-link">{t(item.title)}</span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">{t(item.reason)}</span>
                    </span>
                    <span className="shrink-0 text-[12px] font-bold text-muted">~{item.minutes}′</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="overflow-hidden rounded-2xl border border-rule bg-ink text-sun shadow-sm">
            <div className="grid aspect-[16/9] max-h-44 place-items-center bg-[radial-gradient(circle_at_30%_30%,#333,#161616)]">
              <Clapperboard className="size-12 text-sun/70" aria-hidden />
            </div>
            <div className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sun/60">{t({ ar: "استوديو المحاكاة بالفيديو", en: "Video shadowing studio", fr: "Studio de shadowing" })}</p>
              <h3 className="mt-1 text-[17px] font-black">{t(SHADOW_SET.title)}</h3>
              <p className="mt-1 text-[12px] text-sun/70">
                {t(SHADOW_SET.accent)} · {SHADOW_SET.level} · ~{SHADOW_SET.minutes}′ · {t({ ar: "نص متاح", en: "Transcript included", fr: "Transcription incluse" })}
              </p>
              <Link href="/simmu?cat=shadow#studio" className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-sun px-5 text-[13px] font-bold text-ink transition hover:bg-[#f2d400]">
                {t({ ar: "ابدأ المحاكاة", en: "Start shadowing", fr: "Commencer" })}
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
              </Link>
            </div>
          </section>
        </div>

        {/* Section 5 — the studio */}
        <section id="studio" className="scroll-mt-24">
          <h2 className="mb-4 flex items-center gap-2 text-[18px] font-black tracking-tight text-ink">
            <AudioLines className="size-5 text-link" aria-hidden />
            {t({ ar: "غرفة التدريب", en: "Practice room", fr: "Salle d'entraînement" })}
          </h2>
          <SimmuStudio key={initialCat ?? "default"} cats={cats} shadow={shadow} pairs={MINIMAL_PAIRS} level={level} locale={loc} labels={labels} initialCat={initialCat} />
          <p className="mt-3 text-[12px] text-muted">
            {t({
              ar: "التسجيلات تبقى على جهازك — نرسل النص المعروف فقط إلى مدرّب NVIDIA Nemotron. لا نقيّم لهجتك، بل فهمك الواضح.",
              en: "Recordings stay on your device — only the recognized text is sent to the NVIDIA Nemotron coach. We score intelligibility, not your accent.",
              fr: "Les enregistrements restent sur votre appareil — seul le texte reconnu est envoyé au coach NVIDIA Nemotron. Nous évaluons l'intelligibilité, pas votre accent.",
            })}
          </p>
        </section>
      </Page>
    </LearnShell>
  );
}
