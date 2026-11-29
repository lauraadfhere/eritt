"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { loginAction, registerAction } from "@/lib/auth/actions";
import type { AuthState } from "@/lib/auth/types";

type Mode = "login" | "register";

const ERROR_KEYS = {
  missing: "errorMissing",
  invalid: "errorInvalid",
  credentials: "errorCredentials",
  exists: "errorExists",
  server: "errorServer",
} as const;

export function AuthForm({ mode }: { mode: Mode }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    null,
  );
  const inputClass =
    "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="locale" value={locale} />

      {mode === "register" && (
        <label className="block text-sm font-semibold text-primary-dark">
          {t("name")}
          <input name="name" type="text" autoComplete="name" className={inputClass} />
        </label>
      )}

      <label className="block text-sm font-semibold text-primary-dark">
        {t("email")}
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
          className={inputClass}
        />
      </label>

      <label className="block text-sm font-semibold text-primary-dark">
        {t("password")}
        <input
          name="password"
          type="password"
          required
          minLength={mode === "register" ? 8 : undefined}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          dir="ltr"
          className={inputClass}
        />
        {mode === "register" && (
          <span className="mt-1 block text-xs font-normal text-muted">{t("passwordHint")}</span>
        )}
      </label>

      {state?.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {t(ERROR_KEYS[state.error])}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-primary px-5 py-3 text-base font-bold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? t("submitting") : mode === "login" ? t("submitLogin") : t("submitRegister")}
      </button>
    </form>
  );
}
