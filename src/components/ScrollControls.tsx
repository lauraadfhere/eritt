"use client";

import { useTranslations } from "next-intl";

export default function ScrollControls() {
  const t = useTranslations("Common");

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollDown = () => {
    window.scrollBy({ top: window.innerHeight * 0.8, behavior: "smooth" });
  };

  const buttonClass =
    "flex h-10 w-10 items-center justify-center rounded-full bg-primary-dark text-lg font-bold text-white shadow-lg transition hover:bg-primary hover:scale-105";

  return (
    <div className="fixed bottom-5 end-5 z-40 flex flex-col gap-2">
      <button
        type="button"
        onClick={scrollToTop}
        aria-label={t("toTop")}
        title={t("toTop")}
        className={buttonClass}
      >
        ↑
      </button>
      <button
        type="button"
        onClick={scrollDown}
        aria-label={t("scrollDown")}
        title={t("scrollDown")}
        className={buttonClass}
      >
        ↓
      </button>
    </div>
  );
}
