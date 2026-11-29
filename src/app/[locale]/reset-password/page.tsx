import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { ResetPasswordForm } from "@/components/forms/ResetPasswordForm";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reset-password">): Promise<Metadata> {
  const { locale } = await params;
  const t = localize(locale);
  return { title: `${t({ ar: "كلمة مرور جديدة", en: "New password" })} · I love English` };
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: PageProps<"/[locale]/reset-password">) {
  const { locale } = await params;
  const query = await searchParams;
  const t = localize(locale);
  const userId = typeof query.userId === "string" ? query.userId : "";
  const secret = typeof query.secret === "string" ? query.secret : "";

  return (
    <div className="mx-auto w-full max-w-md px-5 py-16">
      <h1 className="text-3xl font-bold text-primary-dark">
        {t({ ar: "اختر كلمة مرور جديدة", en: "Choose a new password" })}
      </h1>

      {userId && secret ? (
        <>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t({
              ar: "الرابط صالح لمرة واحدة. بعد الحفظ ستُطلب منك كلمة المرور الجديدة في الدخول التالي.",
              en: "This link works once. After saving, the new password is required at your next sign-in.",
            })}
          </p>
          <ResetPasswordForm userId={userId} secret={secret} />
        </>
      ) : (
        <div className="mt-6 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm leading-relaxed">
          <p>
            {t({
              ar: "هذا الرابط ناقص أو منتهي. اطلب رابطاً جديداً من صفحة استعادة كلمة المرور.",
              en: "This link is incomplete or has expired. Request a new one from the password reset page.",
            })}
          </p>
          <p className="mt-3">
            <Link href="/forgot-password" className="font-semibold text-primary underline underline-offset-4">
              {t({ ar: "طلب رابط جديد", en: "Request a new link" })}
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
