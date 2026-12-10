"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { loginAction, registerAction } from "@/lib/auth/actions";
import type { AuthState } from "@/lib/auth/types";
import { pick } from "@/lib/content/types";

type Mode = "login" | "register";

const DEMO_ACCOUNTS = [
  { key: "learner", label: { ar: "متعلم", en: "Learner", fr: "Apprenant" }, email: "learner@demo.eritt.co.uk" },
  { key: "parent", label: { ar: "ولي أمر", en: "Parent", fr: "Parent" }, email: "parent@demo.eritt.co.uk" },
  { key: "teacher", label: { ar: "أستاذ", en: "Teacher", fr: "Enseignant" }, email: "teacher@demo.eritt.co.uk" },
  { key: "admin", label: { ar: "مدير", en: "Admin", fr: "Admin" }, email: "admin@demo.eritt.co.uk" },
] as const;

const DEMO_PASSWORD = "Demo1234!";

// Fills the surrounding form's email/password inputs with a demo account.
function DemoAccounts() {
  const locale = useLocale();
  const t = useTranslations("Auth");
  return (
    <div className="rounded-sm border border-dashed border-line bg-panel p-4">
      <p className="text-xs font-bold uppercase tracking-widest text-muted">
        {t("demoTitle")}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.key}
            type="button"
            onClick={(e) => {
              const form = e.currentTarget.form;
              if (!form) return;
              (form.elements.namedItem("email") as HTMLInputElement).value = account.email;
              (form.elements.namedItem("password") as HTMLInputElement).value = DEMO_PASSWORD;
            }}
            className="rounded-sm border border-line bg-white px-3 py-2 text-start text-xs font-semibold text-ink transition hover:border-link hover:bg-info-soft"
          >
            {pick(locale, account.label)}
            <span className="mt-0.5 block truncate font-normal text-muted" dir="ltr">
              {account.email}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-muted" dir="ltr">
        {t("demoPassword")}: {DEMO_PASSWORD}
      </p>
    </div>
  );
}

const ERROR_KEYS = {
  missing: "errorMissing",
  invalid: "errorInvalid",
  credentials: "errorCredentials",
  exists: "errorExists",
  server: "errorServer",
} as const;

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    null,
  );
  const inputClass =
    "mt-1.5 w-full rounded-sm border border-line bg-white px-3 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form action={formAction} className="mt-1 space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {next && <input type="hidden" name="next" value={next} />}

      {mode === "register" && (
        <label className="block text-sm font-semibold text-primary-dark">
          {t("name")}
          <input name="name" type="text" autoComplete="name" className={inputClass} />
        </label>
      )}

      {mode === "register" && (
        <fieldset className="block">
          <legend className="text-sm font-semibold text-primary-dark">{t("roleLabel")}</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(
              [
                { value: "learner", title: "roleLearner", body: "roleLearnerBody" },
                { value: "parent", title: "roleParent", body: "roleParentBody" },
              ] as const
            ).map((role, index) => (
              <label key={role.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  defaultChecked={index === 0}
                  className="peer sr-only"
                />
                <span className="block rounded-sm border border-line bg-white px-4 py-3 transition peer-checked:border-link peer-checked:bg-info-soft peer-checked:ring-2 peer-checked:ring-link/25">
                  <span className="block text-sm font-bold text-ink">{t(role.title)}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">{t(role.body)}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs leading-snug text-muted">{t("roleNote")}</p>
        </fieldset>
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
        <p role="alert" className="rounded-sm bg-red-50 px-3 py-2 text-sm text-red-700">
          {t(ERROR_KEYS[state.error])}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-sm bg-primary px-5 py-3 text-base font-bold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? t("submitting") : mode === "login" ? t("submitLogin") : t("submitRegister")}
      </button>

      {mode === "login" && <DemoAccounts />}
    </form>
  );
}
