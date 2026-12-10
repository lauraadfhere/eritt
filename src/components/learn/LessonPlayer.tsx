"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale } from "next-intl";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/content/types";
import type { Lesson } from "@/lib/library";
import { recordStep, submitExitCheck, type ExitResult } from "@/lib/actions/learn";
import { buttonClass, SectionTitle } from "@/components/ui";
import { InlineMarkdown, Markdown } from "./Markdown";
import { ListenButton, PracticeList, SpeakingTask, WritingTask } from "./Exercises";
import { L } from "./labels";
import { speakSequence } from "./speech";

type Props = {
  lesson: Lesson;
  signedIn: boolean;
  startStep: number;
  nextHref: string | null;
  slowAudio: boolean;
};

export function LessonPlayer({ lesson, signedIn, startStep, nextHref, slowAudio }: Props) {
  const locale = useLocale();
  const t = (v: (typeof L)[keyof typeof L]) => pick(locale, v);
  const [step, setStep] = useState(Math.min(Math.max(startStep, 1), lesson.steps.length || 1));
  const [slow, setSlow] = useState(slowAudio);
  const [exit, setExit] = useState<string[]>(lesson.exitCheck.map(() => ""));
  const [result, setResult] = useState<ExitResult | null>(null);
  const [pending, start] = useTransition();
  const startedAt = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (signedIn) void recordStep(lesson.id, step);
  }, [signedIn, lesson.id, step]);

  const current = lesson.steps.find((s) => s.n === step) ?? lesson.steps[0];
  const go = (n: number) => {
    setStep(n);
    panelRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    panelRef.current?.focus({ preventScroll: true });
  };

  const finish = () =>
    start(async () => {
      setResult(await submitExitCheck(lesson.id, exit, (Date.now() - startedAt.current) / 1000));
    });

  return (
    <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)_280px]">
      <nav aria-label={t(L.step)} className="lg:sticky lg:top-[7rem] lg:self-start">
        <ol className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible lg:border lg:border-rule">
          {lesson.steps.map((s) => (
            <li key={s.n} className="shrink-0 lg:border-b lg:border-rule lg:last:border-b-0">
              <button
                type="button"
                onClick={() => go(s.n)}
                aria-current={s.n === step ? "step" : undefined}
                className={`flex w-full items-center gap-3 px-3 py-2.5 text-start text-[14px] ${
                  s.n === step ? "bg-chrome text-white" : s.n < step ? "bg-brand-soft text-text hover:bg-[#d7ebdf]" : "bg-white text-text hover:bg-panel"
                }`}
              >
                <span className={`grid size-6 shrink-0 place-items-center text-[12px] font-semibold ${s.n === step ? "bg-white text-text" : s.n < step ? "bg-brand text-white" : "bg-panel-head"}`}>
                  {s.n < step ? <Check className="size-3.5" aria-hidden /> : s.n}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium" lang="en">
                    {s.name}
                  </span>
                  {s.duration && <span className={`block text-[12px] ${s.n === step ? "text-white/70" : "text-muted"}`}>{s.duration}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div ref={panelRef} tabIndex={-1} className="min-w-0 scroll-mt-32 outline-none">
        <section key={step} className="step-enter bg-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-panel-head px-4 py-2.5">
            <SectionTitle size="md" as="h2">
              <span lang="en">
                {t(L.step)} {current.n} · {current.name}
              </span>
            </SectionTitle>
            {current.note && <span className="text-[12px] text-muted italic">{current.note}</span>}
          </div>

          <div className="space-y-5 px-4 py-5 sm:px-6" lang="en" dir="ltr">
            {current.n === 2 && lesson.dialogue.length > 0 ? (
              <>
                <div className="flex flex-wrap items-center gap-4">
                  <button type="button" className={buttonClass("dark", "sm")} onClick={() => speakSequence(lesson.dialogue.map((d) => d.line), slow)}>
                    {t(L.listenAll)}
                  </button>
                  <label className="inline-flex items-center gap-2 text-[13px]">
                    <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="size-4 accent-[var(--color-brand)]" />
                    {t(L.slow)}
                  </label>
                </div>
                <ul className="divide-y divide-rule border border-rule bg-white">
                  {lesson.dialogue.map((d, i) => (
                    <li key={i} className="flex items-start gap-3 px-3 py-2.5">
                      <ListenButton text={d.line} slow={slow} />
                      <p className="text-[15px] leading-relaxed">
                        <span className="me-2 font-semibold">{d.speaker}:</span>
                        <InlineMarkdown text={d.line} />
                      </p>
                    </li>
                  ))}
                </ul>
                <Markdown source={current.body.replace(/^>.*$/gm, "").trim()} className="text-[14px] text-muted" />
              </>
            ) : current.n === 4 && lesson.practice.length > 0 ? (
              <PracticeList items={lesson.practice} />
            ) : (
              <Markdown source={current.n === 8 ? "" : current.body} className="text-[15px]" />
            )}

            {current.n === 5 && <SpeakingTask lessonId={lesson.id} signedIn={signedIn} />}
            {current.n === 6 && <WritingTask lessonId={lesson.id} signedIn={signedIn} />}
            {current.n === 7 && (
              <div className="border border-rule bg-white p-4" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
                <p className="text-[14px] text-muted">{t(L.roleplayNote)}</p>
                <Link href={`/ai-practice?lesson=${lesson.id}`} className={`mt-3 ${buttonClass("dark", "sm")}`}>
                  {t(L.roleplay)}
                </Link>
              </div>
            )}

            {current.n === 8 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  finish();
                }}
                className="space-y-4"
              >
                <ol className="space-y-3">
                  {lesson.exitCheck.map((item, i) => {
                    const graded = result?.ok ? result.correct[i] : null;
                    return (
                      <li key={i} className="border border-rule bg-white p-4">
                        <label htmlFor={`exit-${i}`} className="block text-[15px] leading-relaxed">
                          <span className="me-2 font-semibold text-muted">{i + 1}.</span>
                          <InlineMarkdown text={item.prompt} />
                        </label>
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            id={`exit-${i}`}
                            value={exit[i]}
                            onChange={(e) => setExit((prev) => prev.map((p, j) => (j === i ? e.target.value : p)))}
                            disabled={Boolean(result?.ok)}
                            autoComplete="off"
                            className="min-h-10 min-w-0 flex-1 border border-[#b5b5b5] px-3 text-[15px] outline-none focus:border-text disabled:bg-panel"
                          />
                          {graded === true && <Check className="size-5 text-brand" aria-label={pick(locale, L.right)} />}
                          {graded === false && <X className="size-5 text-danger" aria-label={pick(locale, L.tryAgain)} />}
                        </div>
                        {graded === false && (
                          <p className="mt-2 text-[13px] text-muted">
                            {t(L.answer)}: <span className="font-semibold text-text">{item.answer}</span>
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
                {!result?.ok && (
                  <button type="submit" disabled={pending} className={buttonClass("primary")}>
                    {pending ? t(L.finishing) : t(L.finish)}
                  </button>
                )}
              </form>
            )}
          </div>

          {current.n === 8 && result && (
            <div className="border-t border-rule bg-white px-4 py-5 sm:px-6" aria-live="polite" dir={locale === "ar" ? "rtl" : "ltr"}>
              {result.ok ? (
                <>
                  <SectionTitle size="md" as="h3" tone="brand">
                    {t(L.result)}: {Math.round(result.score * 100)}%
                  </SectionTitle>
                  <p className="mt-2 text-[14px] text-muted">{t(L.saved)}</p>
                  {result.certificates.map((code) => (
                    <p key={code} className="mt-2 text-[14px] font-semibold">
                      {t(L.cert)}{" "}
                      <Link href={`/certificates/verify/${code}`} className="text-link underline" dir="ltr">
                        {code}
                      </Link>
                    </p>
                  ))}
                  <div className="mt-4 flex flex-wrap gap-3">
                    {nextHref && (
                      <Link href={nextHref} className={buttonClass("primary")}>
                        {t(L.nextLesson)}
                      </Link>
                    )}
                    <Link href="/review" className={buttonClass("secondary")}>
                      {t(L.goReview)}
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[14px]">{t(L.guestSave)}</p>
                  <Link href="/register" className={`mt-3 ${buttonClass("primary")}`}>
                    {t(L.register)}
                  </Link>
                </>
              )}
            </div>
          )}
        </section>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(step - 1)} disabled={step <= 1} className={buttonClass("secondary", "sm")}>
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
            {t(L.prev)}
          </button>
          {step < lesson.steps.length && (
            <button type="button" onClick={() => go(step + 1)} className={buttonClass("dark", "sm")}>
              {t(L.next)}
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-[7rem] lg:self-start">
        <section>
          <SectionTitle size="sm" as="h2">
            {t(L.objectives)}
          </SectionTitle>
          <ul className="mt-3 space-y-1.5 text-[14px]" lang="en" dir="ltr">
            {lesson.objectives.map((o) => (
              <li key={o} className="flex gap-2">
                <Check className="mt-1 size-3.5 shrink-0 text-brand" aria-hidden />
                <InlineMarkdown text={o} />
              </li>
            ))}
          </ul>
        </section>
        {lesson.vocabulary.length > 0 && (
          <section>
            <SectionTitle size="sm" as="h2">
              {t(L.vocab)}
            </SectionTitle>
            <table className="mt-3 w-full border border-rule text-[13px]">
              <thead className="bg-panel-head">
                <tr>
                  {lesson.vocabHeader.map((h) => (
                    <th key={h} scope="col" className="px-2 py-1.5 text-start font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lesson.vocabulary.map((v) => (
                  <tr key={v.en} className="border-t border-rule bg-white align-top">
                    <td className="px-2 py-1.5 font-medium" lang="en" dir="ltr">
                      <span className="inline-flex items-center gap-1">
                        <ListenButton text={v.en.split("/")[0]} slow={slow} />
                        <InlineMarkdown text={v.en} />
                      </span>
                    </td>
                    <td className="px-2 py-1.5" lang="ar" dir="rtl">
                      <InlineMarkdown text={v.ar} />
                    </td>
                    <td className="px-2 py-1.5" lang="fr" dir="ltr">
                      <InlineMarkdown text={v.fr} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        {lesson.notes.length > 0 && (
          <section>
            <SectionTitle size="sm" as="h2">
              {t(L.tips)}
            </SectionTitle>
            <div className="mt-3 divide-y divide-rule border border-rule bg-white" lang="en" dir="ltr">
              {lesson.notes.map((n) => (
                <details key={n.label} className="group px-3 py-2">
                  <summary className="cursor-pointer text-[14px] font-medium">{n.label}</summary>
                  <Markdown source={n.body} className="mt-2 text-[13px]" />
                </details>
              ))}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
}
