"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Mic, RefreshCw } from "lucide-react";
import { pick } from "@/lib/content/types";
import { ensureMic, listMics, type MicDevice } from "./speech";

const copy = {
  title: { ar: "فحص الميكروفون", en: "Microphone check", fr: "Test du micro" },
  desc: {
    ar: "لنتأكد أن ميكروفونك مضبوط بشكل صحيح.",
    en: "Let’s make sure your microphone is set up properly.",
    fr: "Vérifions que votre micro est bien configuré.",
  },
  prompt: {
    ar: 'في الخطوة التالية ستُطلب منك قراءة الجملة المعروضة في الميكروفون التالي:',
    en: 'On the next step, you’ll be prompted to say the shown phrase into the following microphone:',
    fr: "À l'étape suivante, vous prononcerez la phrase affichée dans ce micro :",
  },
  refresh: { ar: "تحديث", en: "Refresh", fr: "Actualiser" },
  cancel: { ar: "إلغاء", en: "Cancel", fr: "Annuler" },
  begin: { ar: "ابدأ", en: "Begin", fr: "Commencer" },
  denied: {
    ar: "تعذّر الوصول إلى الميكروفون. اسمح بالوصول من شريط المتصفح ثم حدّث القائمة.",
    en: "Couldn’t reach the microphone. Allow access in the browser bar, then refresh the list.",
    fr: "Micro inaccessible. Autorisez l’accès dans le navigateur, puis actualisez la liste.",
  },
};

// Mic setup dialog (Rosetta-style): device picker + permission probe.
export function MicCheck({ onCancel, onReady }: { onCancel: () => void; onReady: (deviceId?: string) => void }) {
  const locale = useLocale();
  const t = (v: (typeof copy)[keyof typeof copy]) => pick(locale, v);
  const [mics, setMics] = useState<MicDevice[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    setMics(await listMics());
  }

  // Probe once on open so the browser asks permission and real device names load.
  useEffect(() => {
    let live = true;
    void (async () => {
      const ok = await ensureMic();
      if (!live) return;
      if (!ok) setFailed(true);
      await refresh();
    })();
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/45 p-4" role="dialog" aria-modal="true" aria-label={t(copy.title)}>
      <div className="scrim-in w-full max-w-md rounded-xl bg-white text-center shadow-[0_24px_60px_-20px_rgba(20,20,20,0.55)]">
        <h2 className="border-b border-line px-6 py-4 font-display text-xl font-bold text-ink">{t(copy.title)}</h2>
        <div className="px-8 pb-7 pt-5">
          <p className="text-[14px] text-text">{t(copy.desc)}</p>
          <span aria-hidden className="mx-auto mt-5 grid size-16 place-items-center rounded-full bg-panel">
            <Mic className="size-7 text-link" aria-hidden />
          </span>
          <p className="mt-5 text-[13.5px] leading-relaxed text-text">{t(copy.prompt)}</p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <select
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              aria-label={t(copy.title)}
              className="h-9 max-w-56 rounded-md border border-line bg-white px-2 text-[13px] text-text outline-none focus:border-ink"
            >
              {mics.length === 0 && <option value="">{t(copy.title)}…</option>}
              {mics.map((m) => (
                <option key={m.deviceId || m.label} value={m.deviceId}>
                  {m.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => void refresh()} className="inline-flex items-center gap-1 text-[13px] font-semibold text-link hover:underline">
              {t(copy.refresh)}
              <RefreshCw className="size-3.5" aria-hidden />
            </button>
          </div>
          {failed && <p className="mt-3 text-[12.5px] font-semibold text-warn">{t(copy.denied)}</p>}
          <div className="mt-7 flex justify-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="min-w-28 rounded-md border border-line bg-white px-5 py-2.5 text-[14px] font-semibold text-link transition hover:border-link"
            >
              {t(copy.cancel)}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const ok = await ensureMic(deviceId || undefined);
                setBusy(false);
                if (ok) onReady(deviceId || undefined);
                else setFailed(true);
              }}
              className="min-w-28 rounded-md bg-link px-5 py-2.5 text-[14px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {t(copy.begin)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
