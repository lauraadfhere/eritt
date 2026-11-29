"use client";

import { useTranslations } from "next-intl";

export default function Loading() {
  const t = useTranslations("Common");

  return (
    <div
      role="status"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-4"
    >
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
      <span className="text-sm font-medium text-muted">{t("loading")}</span>
    </div>
  );
}
