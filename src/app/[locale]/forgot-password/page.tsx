import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ForgotPasswordForm } from "@/components/forms/ForgotPasswordForm";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/forgot-password">): Promise<Metadata> {
  const { locale } = await params;
  const t = localize(locale);
  return { title: `${t({ ar: "استعادة كلمة المرور", en: "Password reset" })} · I love English` };
}

export default async function ForgotPasswordPage({
  params,
}: PageProps<"/[locale]/forgot-password">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <div className="mx-auto w-full max-w-md px-5 py-16">
      <h1 className="text-3xl font-bold text-primary-dark">
        {t({ ar: "استعادة كلمة المرور", en: "Reset your password" })}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {t({
          ar: "اكتب بريد حسابك وسنرسل رابطاً لإعادة تعيين كلمة المرور. لا نكشف إن كان البريد مسجلاً أم لا.",
          en: "Enter your account email and we will send a link to reset your password. We do not reveal whether an address is registered.",
        })}
      </p>

      <ForgotPasswordForm />

      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="font-semibold text-primary">
          {nav("login")}
        </Link>
        {" · "}
        <Link href="/contact" className="font-semibold text-primary">
          {t({ ar: "تحتاج مساعدة؟", en: "Need help?" })}
        </Link>
      </p>
    </div>
  );
}
