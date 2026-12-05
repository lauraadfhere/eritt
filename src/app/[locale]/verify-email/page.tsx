import type { Metadata } from "next";
import { Badge, ButtonLink, Callout, Page, Section } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { consumeEmailToken } from "@/lib/email/verify";
import { sendEmail } from "@/lib/email/send";
import { welcomeEmail } from "@/lib/email/templates";
import { first, update, Query } from "@/lib/db";
import { localize } from "@/lib/content/types";
import type { Profile } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/verify-email">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "تأكيد البريد", en: "Confirm your email", fr: "Confirmez votre e-mail" }) };
}

export default async function VerifyEmailPage({ params, searchParams }: PageProps<"/[locale]/verify-email">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const token = String(sp.token ?? "");

  let ok = false;
  let email = "";
  if (token) {
    const row = await consumeEmailToken(token, "signup_confirm");
    if (row) {
      ok = true;
      email = row.email;
      const profile = await first<Profile>("profiles", [
        Query.or([Query.equal("profileId", row.userId), Query.equal("userId", row.userId)]),
        Query.limit(1),
      ]);
      if (profile) await update<Profile>("profiles", profile.$id, { emailVerified: true });
      await sendEmail(welcomeEmail(row.email, profile?.name ?? "", locale));
    }
  }

  return (
    <>
      <HeroBanner
        title={t({ ar: "تأكيد البريد الإلكتروني", en: "Email confirmation", fr: "Confirmation de l'e-mail" })}
        description={ok
          ? t({ ar: `تم تأكيد ${email} — حسابك جاهز.`, en: `${email} is confirmed — your account is ready.`, fr: `${email} est confirmé — votre compte est prêt.` })
          : t({ ar: "هذا الرابط غير صالح أو انتهت صلاحيته.", en: "This link is invalid or has expired.", fr: "Ce lien est invalide ou a expiré." })}
      />
      <Page narrow>
        <Section title={t({ ar: "حالة التأكيد", en: "Confirmation status", fr: "Statut de confirmation" })}>
          {ok ? (
            <Callout tone="success" title={t({ ar: "تم التأكيد", en: "Email confirmed", fr: "E-mail confirmé" })}>
              {t({ ar: "يمكنك الآن الاستفادة من كل ميزات المنصة: تتبع التقدم، الشهادات، والأقسام.", en: "You now have access to every feature: progress tracking, certificates and classes.", fr: "Vous avez accès à toutes les fonctionnalités : suivi, certificats et classes." })}{" "}
              <Badge tone="green">{email}</Badge>
            </Callout>
          ) : (
            <Callout tone="warn" title={t({ ar: "رابط غير صالح", en: "Invalid link", fr: "Lien invalide" })}>
              {t({ ar: "اطلب رسالة تأكيد جديدة من صفحة ملفك الشخصي.", en: "Request a fresh confirmation email from your profile page.", fr: "Demandez un nouvel e-mail depuis votre profil." })}
            </Callout>
          )}
          <div className="mt-6 flex gap-3">
            <ButtonLink href="/dashboard">{t({ ar: "لوحتي", en: "My dashboard", fr: "Mon tableau" })}</ButtonLink>
            <ButtonLink href="/lessons" variant="secondary">{t({ ar: "تصفح الدروس", en: "Browse lessons", fr: "Voir les leçons" })}</ButtonLink>
          </div>
        </Section>
      </Page>
    </>
  );
}
