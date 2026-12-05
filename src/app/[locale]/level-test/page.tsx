import type { Metadata } from "next";
import { CheckCircle2, ClipboardList, Send } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge, Breadcrumbs, Callout, Field, Page, Section, Submit } from "@/components/ui";
import { courseUnits } from "@/lib/course";
import { getSession } from "@/lib/session";
import { requestLevelTest } from "@/lib/actions/test-request";
import { localize } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/level-test">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "اختبار المستوى", en: "Level test", fr: "Test de niveau" }) };
}

const LEVELS = ["A1", "A2", "B1", "B2"] as const;

// Which course units feed each level's practice test.
const LEVEL_UNITS: Record<string, number[]> = {
  A1: [1, 2, 3, 4, 5],
  A2: [6, 7, 8, 9, 10],
  B1: [8, 9, 10],
  B2: [9, 10],
};

export default async function LevelTestPage({ params, searchParams }: PageProps<"/[locale]/level-test">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await getSession();
  const level = String(sp.level ?? "").toUpperCase();
  const units = LEVEL_UNITS[level] ? courseUnits.filter((u) => LEVEL_UNITS[level].includes(u.n)) : [];
  const beyondCourse = level === "B1" || level === "B2";

  return (
    <>
      {/* Clean yellow hero flowing from the site header */}
      <section className="bg-sun text-ink">
        <div className="mx-auto max-w-3xl px-6 pb-12 pt-9 text-center">
          <span className="inline-grid size-12 place-items-center rounded-full bg-ink text-sun">
            <ClipboardList className="size-6" aria-hidden />
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold text-balance sm:text-[2.6rem]">
            {t({ ar: "اختبار المستوى", en: "Level test", fr: "Test de niveau" })}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[0.95rem] leading-relaxed text-ink/75">
            {t({
              ar: "اختر مستواك المستهدف، جرّب التحقق الذاتي من الوحدات، ثم اطلب اختباراً رسمياً يراجعه فريق الأساتذة.",
              en: "Pick your target level, try the unit self-checks, then request an official test reviewed by our teaching team.",
              fr: "Choisissez votre niveau cible, essayez les auto-évaluations, puis demandez un test officiel corrigé par l'équipe.",
            })}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {LEVELS.map((l) => (
              <Link
                key={l}
                href={`/level-test?level=${l}`}
                aria-pressed={level === l}
                className={`rounded-full border px-5 py-2 font-display text-lg font-bold transition ${
                  level === l ? "border-ink bg-ink text-sun" : "border-ink/30 bg-white/40 text-ink hover:border-ink hover:bg-white"
                }`}
                dir="ltr"
              >
                {l}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Breadcrumbs
        items={[
          { label: t({ ar: "الرئيسية", en: "Home", fr: "Accueil" }), href: "/" },
          { label: t({ ar: "اختبار المستوى", en: "Level test", fr: "Test de niveau" }) },
        ]}
      />
      <Page>
        {sp.sent === "1" && (
          <Callout tone="success" title={t({ ar: "تم إرسال الطلب", en: "Request sent", fr: "Demande envoyée" })}>
            {t({ ar: "وصل طلبك لفريق الأساتذة — سيراسلونك باختبار المستوى قريباً.", en: "Your request reached the teaching team — they will send your level test soon.", fr: "Votre demande est arrivée — l'équipe vous enverra le test bientôt." })}
          </Callout>
        )}
        {sp.error === "level" && (
          <Callout tone="warn">{t({ ar: "اختر مستوى أولاً.", en: "Choose a level first.", fr: "Choisissez un niveau d'abord." })}</Callout>
        )}

        {!level && (
          <Section
            title={t({ ar: "كيف يعمل", en: "How it works", fr: "Comment ça marche" })}
            description={t({ ar: "ثلاث خطوات بسيطة.", en: "Three simple steps.", fr: "Trois étapes simples." })}
          >
            <ol className="grid gap-4 sm:grid-cols-3">
              {[
                { n: 1, title: t({ ar: "اختر مستواك", en: "Pick your level", fr: "Choisissez le niveau" }), body: t({ ar: "A1 مبتدئ إلى B2 فوق المتوسط.", en: "A1 beginner to B2 upper-intermediate.", fr: "A1 débutant à B2 intermédiaire." }) },
                { n: 2, title: t({ ar: "جرّب التحقق الذاتي", en: "Try the self-check", fr: "Essayez l'auto-test" }), body: t({ ar: "أسئلة 'أستطيع' مأخوذة من وحدات المنهج نفسه.", en: "Can-do statements taken from the real course units.", fr: "Des affirmations tirées des vraies unités du cours." }) },
                { n: 3, title: t({ ar: "اطلب الاختبار الرسمي", en: "Request the test", fr: "Demandez le test" }), body: t({ ar: "أستاذ حقيقي يراجع ويمنحك نتيجة معتمدة.", en: "A real teacher reviews and gives you a verified result.", fr: "Un vrai enseignant corrige et valide votre niveau." }) },
              ].map((s) => (
                <li key={s.n} className="rounded-xl border border-line bg-white p-5">
                  <span className="grid size-8 place-items-center rounded-full bg-sun text-[14px] font-bold text-ink">{s.n}</span>
                  <h3 className="mt-3 font-bold text-ink">{s.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {level && (
          <>
            {beyondCourse && (
              <Callout tone="info" title={t({ ar: "فوق محتوى المنهج", en: "Beyond the course", fr: "Au-delà du cours" })}>
                {t({
                  ar: `منهجنا الحالي يغطي A1–A2+. اختبار ${level} رسمي يُعدّه فريق الأساتذة — اطلبه بالأسفل، وجرّب أصعب الوحدات أولاً.`,
                  en: `Our current course covers A1–A2+. An official ${level} test is prepared by the teaching team — request it below, and try the hardest units first.`,
                  fr: `Notre cours couvre A1–A2+. Un test officiel ${level} est préparé par l'équipe — demandez-le ci-dessous.`,
                })}
              </Callout>
            )}
            <Section
              title={t({ ar: `التحقق الذاتي — ${level}`, en: `Self-check — ${level}`, fr: `Auto-évaluation — ${level}` })}
              description={t({
                ar: "ضع علامة على كل عبارة تستطيع فعلها بثقة. أقل من ٧٠٪؟ ابدأ بالوحدة السابقة.",
                en: "Tick every statement you can do confidently. Under 70%? Start from the earlier unit.",
                fr: "Cochez chaque affirmation maîtrisée. Moins de 70 % ? Commencez par l'unité précédente.",
              })}
            >
              <ol className="grid gap-4 md:grid-cols-2">
                {units.map((u) => (
                  <li key={u.slug} className="rounded-xl border border-line bg-white p-5">
                    <div className="flex items-center justify-between gap-3">
                      <Link href={`/course/${u.slug}`} className="font-display text-[17px] font-semibold text-ink hover:text-link" lang="en">
                        {String(u.n).padStart(2, "0")} · {u.title}
                      </Link>
                      <Badge tone="muted">{u.cefr}</Badge>
                    </div>
                    <ul className="mt-3.5 space-y-2" lang="en">
                      {u.selfCheck.map((check, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-text">
                          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-ink)]" id={`u${u.n}-c${i}`} />
                          <label htmlFor={`u${u.n}-c${i}`}>{check}</label>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </Section>

            <Section
              title={t({ ar: "اطلب الاختبار الرسمي", en: "Request the official test", fr: "Demander le test officiel" })}
              description={t({
                ar: "يرسل طلبك لفريق الأساتذة مباشرة — يجهّزون اختباراً مكتوباً لك.",
                en: "Your request goes straight to the teaching team — they prepare a written test for you.",
                fr: "Votre demande va directement à l'équipe — elle prépare un test écrit.",
              })}
            >
              {session ? (
                <form action={requestLevelTest} className="max-w-xl space-y-4 rounded-xl border border-line bg-white p-6">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="level" value={level} />
                  <div className="flex items-center gap-3 rounded-lg bg-panel px-4 py-3">
                    <CheckCircle2 className="size-5 shrink-0 text-link" aria-hidden />
                    <p className="text-[14px] text-ink">
                      {t({ ar: "تطلب اختبار", en: "Requesting a" })} <strong dir="ltr">{level}</strong> {t({ ar: "باسم", en: "test as" })} <strong>{session.active.name}</strong>
                    </p>
                  </div>
                  <Field
                    label={t({ ar: "ملاحظة للأستاذ (اختياري)", en: "Note for the teacher (optional)", fr: "Note pour l'enseignant (facultatif)" })}
                    name="note"
                    placeholder={t({ ar: "مثلاً: أحتاجه لامتحان BEM…", en: "e.g. I need it for the BEM exam…", fr: "ex. pour l'examen BEM…" })}
                    maxLength={500}
                  />
                  <Submit>
                    <Send className="size-4" aria-hidden />
                    {t({ ar: "أرسل الطلب", en: "Send request", fr: "Envoyer" })}
                  </Submit>
                </form>
              ) : (
                <Callout tone="info" title={t({ ar: "سجّل الدخول أولاً", en: "Sign in first", fr: "Connectez-vous" })}>
                  {t({ ar: "طلب الاختبار الرسمي يحتاج حساباً — تسجيلك يحفظ مستواك وتقدمك.", en: "Requesting the official test needs an account — sign-up keeps your level and progress.", fr: "La demande nécessite un compte — l'inscription garde votre niveau." })}{" "}
                  <Link href="/register" className="font-bold text-link underline underline-offset-4">
                    {t({ ar: "أنشئ حساباً مجانياً", en: "Create a free account", fr: "Créer un compte" })}
                  </Link>
                </Callout>
              )}
            </Section>
          </>
        )}
      </Page>
    </>
  );
}
