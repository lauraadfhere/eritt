"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Cookie } from "lucide-react";
import { Link } from "@/i18n/navigation";

const KEY = "ile_cookie_consent";

type Choice = "all" | "essential";

const copy = {
  title: { en: "We use cookies", ar: "نستخدم ملفات تعريف الارتباط", fr: "Nous utilisons des cookies" },
  body: {
    en: "Essential cookies keep you signed in and remember your setup. Optional cookies help us improve lessons and measure progress. Choose what you're comfortable with — you can change it anytime.",
    ar: "ملفات أساسية تُبقيك مسجّلاً وتحفظ إعداداتك، وملفات اختيارية تساعدنا على تحسين الدروس وقياس التقدّم. اختر ما يناسبك — يمكنك تغييره في أي وقت.",
    fr: "Les cookies essentiels vous gardent connecté et mémorisent vos réglages. Les cookies optionnels nous aident à améliorer les leçons et à mesurer la progression. Choisissez librement — modifiable à tout moment.",
  },
  accept: { en: "Accept all", ar: "قبول الكل", fr: "Tout accepter" },
  essential: { en: "Essential only", ar: "الأساسية فقط", fr: "Essentiels seulement" },
  more: { en: "Read our privacy policy", ar: "اقرأ سياسة الخصوصية", fr: "Lire la politique de confidentialité" },
};

// Stores the choice for both client checks and server-side reading.
function persist(choice: Choice) {
  const payload = JSON.stringify({ v: choice, at: Date.now() });
  localStorage.setItem(KEY, payload);
  document.cookie = `${KEY}=${choice}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

export function CookieBanner() {
  const locale = useLocale();
  const t = (v: { en: string; ar: string; fr: string }) => v[locale as "en" | "ar" | "fr"] ?? v.en;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(KEY)) return;
    const id = window.setTimeout(() => setVisible(true), 900);
    return () => window.clearTimeout(id);
  }, []);

  if (!visible) return null;

  const choose = (choice: Choice) => {
    persist(choice);
    setVisible(false);
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="cookie-title" className="fixed inset-0 z-[90] grid place-items-center bg-ink/45 px-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-[0_30px_80px_-20px_rgba(20,20,20,0.55)]">
        <div className="h-1.5 bg-sun" aria-hidden />
        <div className="p-6">
          <div className="flex items-center gap-3">
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-sun text-ink">
              <Cookie className="size-5" />
            </span>
            <h2 id="cookie-title" className="font-display text-xl font-bold">{t(copy.title)}</h2>
          </div>
          <p className="mt-3.5 text-[13.5px] leading-relaxed text-muted">{t(copy.body)}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => choose("all")}
              className="min-h-11 flex-1 rounded-lg bg-ink px-5 text-[14px] font-bold text-sun transition hover:bg-[#2a2a2a]"
            >
              {t(copy.accept)}
            </button>
            <button
              type="button"
              onClick={() => choose("essential")}
              className="min-h-11 flex-1 rounded-lg border border-ink/25 px-5 text-[14px] font-bold text-ink transition hover:bg-panel"
            >
              {t(copy.essential)}
            </button>
          </div>
          <Link href="/privacy" className="mt-4 inline-block text-[12.5px] font-semibold text-link underline underline-offset-4">
            {t(copy.more)}
          </Link>
        </div>
      </div>
    </div>
  );
}
