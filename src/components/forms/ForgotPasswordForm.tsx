"use client";

import { useActionState } from "react";
import { useLocale } from "next-intl";
import { requestPasswordReset, type ResetState } from "@/lib/auth/password-reset";

const messages = {
  missing: {
    ar: "أدخل بريداً إلكترونياً صحيحاً.",
    en: "Enter a valid email address.",
  },
  invalid: {
    ar: "الرابط غير صالح أو منتهي. اطلب رابطاً جديداً.",
    en: "This link is invalid or has expired. Request a new one.",
  },
  sent: {
    ar: "إن كان هناك حساب بهذا البريد، فسيصلك رابط إعادة التعيين خلال دقائق. تحقق من مجلد البريد غير المرغوب.",
    en: "If an account exists for that address, a reset link arrives within minutes. Check your spam folder.",
  },
  server: {
    ar: "تعذّر إرسال الرابط الآن. حاول لاحقاً.",
    en: "The link could not be sent now. Please try again later.",
  },
} as const;

export function ForgotPasswordForm() {
  const locale = useLocale();
  const l = (ar: string, en: string) => (locale === "en" ? en : ar);
  const [state, formAction, pending] = useActionState<ResetState, FormData>(
    requestPasswordReset,
    null,
  );
  const inputClass =
    "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="locale" value={locale} />
      <label className="block text-sm font-semibold text-primary-dark">
        {l("البريد الإلكتروني", "Email")}
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
          className={inputClass}
        />
      </label>

      {state?.error && (
        <p
          role="status"
          className={`rounded-md px-3 py-2 text-sm ${
            state.error === "sent" ? "bg-green-light text-green" : "bg-red-50 text-red-700"
          }`}
        >
          {messages[state.error][locale === "en" ? "en" : "ar"]}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-primary px-5 py-3 text-base font-bold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? l("يرجى الانتظار…", "Please wait…") : l("أرسل رابط إعادة التعيين", "Send the reset link")}
      </button>
    </form>
  );
}
