"use client";

import { useActionState } from "react";
import { useLocale } from "next-intl";
import { confirmPasswordReset, type ResetState } from "@/lib/auth/password-reset";

export function ResetPasswordForm({
  userId,
  secret,
}: {
  userId: string;
  secret: string;
}) {
  const locale = useLocale();
  const l = (ar: string, en: string) => (locale === "en" ? en : ar);
  const [state, formAction, pending] = useActionState<ResetState, FormData>(
    confirmPasswordReset,
    null,
  );
  const inputClass =
    "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="secret" value={secret} />

      <label className="block text-sm font-semibold text-primary-dark">
        {l("كلمة المرور الجديدة", "New password")}
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          dir="ltr"
          className={inputClass}
        />
        <span className="mt-1 block text-xs font-normal text-muted">
          {l("٨ أحرف على الأقل.", "At least 8 characters.")}
        </span>
      </label>

      <label className="block text-sm font-semibold text-primary-dark">
        {l("تأكيد كلمة المرور", "Confirm the password")}
        <input
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          dir="ltr"
          className={inputClass}
        />
      </label>

      {state?.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error === "server"
            ? l("تعذّر تحديث كلمة المرور. قد يكون الرابط منتهياً.", "The password could not be updated. The link may have expired.")
            : l("تحقق من الحقلين: ٨ أحرف على الأقل، وكلمتان متطابقتان.", "Check both fields: at least 8 characters and both matching.")}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-primary px-5 py-3 text-base font-bold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? l("يرجى الانتظار…", "Please wait…") : l("حفظ كلمة المرور", "Save the new password")}
      </button>
    </form>
  );
}
