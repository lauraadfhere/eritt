import type { Metadata } from "next";
import { Badge, ButtonLink, Callout, DataTable, Field, KeyValueList, Page, Panel, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { LearnShell } from "@/components/learn/LearnShell";
import { requireSession } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { redeemVoucher } from "@/lib/actions/learn";
import { Query, list } from "@/lib/db";
import { nowMs } from "@/lib/time";
import type { Subscription } from "@/lib/types";

const PLAN_NAMES: Record<string, { ar: string; en: string; fr: string }> = {
  free: { ar: "مجاني", en: "Free", fr: "Gratuit" },
  plus: { ar: "بلس", en: "Plus", fr: "Plus" },
  pro: { ar: "برو", en: "Pro", fr: "Pro" },
  family: { ar: "العائلة", en: "Family", fr: "Famille" },
  institution: { ar: "مؤسسة", en: "Institution", fr: "Institution" },
};

export async function generateMetadata({ params }: PageProps<"/[locale]/subscription">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "الاشتراك", en: "Plan", fr: "Abonnement" }) };
}

export default async function SubscriptionPage({ params, searchParams }: PageProps<"/[locale]/subscription">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  const session = await requireSession();
  const subs = await list<Subscription>("subscriptions", [Query.equal("userId", session.user.id), Query.orderDesc("$createdAt"), Query.limit(20)]);
  const now = nowMs();
  const active = subs.find((s) => s.status === "active" && (!s.endsAt || new Date(s.endsAt).getTime() > now));
  const date = (s: string | null) => (s ? new Date(s).toLocaleDateString(locale) : "—");

  return (
    <>
      <HeroBanner title={t({ ar: "اشتراكي", en: "My plan", fr: "Mon abonnement" })} description={t({ ar: "خطة مجانية مفيدة فعلاً، وخطط مدفوعة بالقسيمة أو بالدفع المحلي.", en: "A genuinely useful free plan, and paid plans by voucher or local payment.", fr: "Une offre gratuite utile, et des offres payantes par coupon ou paiement local." })} />
      <LearnShell active="/subscription">
      <Page>
        {sp.voucher === "ok" && <Callout tone="success">{t({ ar: "فُعّلت القسيمة. شكراً لك!", en: "Voucher activated. Thank you!", fr: "Coupon activé. Merci !" })}</Callout>}
        {sp.voucher === "invalid" && <Callout tone="danger">{t({ ar: "القسيمة غير صالحة أو مستعملة. تحقق من الرمز أو اتصل بالدعم.", en: "This voucher is invalid or already used. Check the code or contact support.", fr: "Coupon invalide ou déjà utilisé." })}</Callout>}

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={t({ ar: "خطتك الحالية", en: "Current plan", fr: "Offre actuelle" })}>
            <KeyValueList
              items={[
                { label: t({ ar: "الخطة", en: "Plan", fr: "Offre" }), value: <Badge tone={active ? "brand" : "muted"}>{t(PLAN_NAMES[active?.plan ?? "free"])}</Badge> },
                { label: t({ ar: "تنتهي في", en: "Ends on", fr: "Fin le" }), value: date(active?.endsAt ?? null) },
                { label: t({ ar: "طريقة الدفع", en: "Payment method", fr: "Paiement" }), value: active?.method ?? "—" },
              ]}
            />
            <div className="mt-4">
              <ButtonLink href="/pricing" variant="secondary" size="sm">{t({ ar: "قارن الخطط", en: "Compare plans", fr: "Comparer les offres" })}</ButtonLink>
            </div>
          </Panel>
          <Panel title={t({ ar: "فعّل قسيمة", en: "Redeem a voucher", fr: "Utiliser un coupon" })}>
            <p className="mb-4 text-[14px] text-muted">{t({ ar: "اشترِ قسيمة من بائع معتمد قرب منزلك وأدخل رمزها هنا.", en: "Buy a voucher from an authorised shop near you and enter its code here.", fr: "Achetez un coupon chez un revendeur agréé et saisissez son code." })}</p>
            <form action={redeemVoucher} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="locale" value={locale} />
              <div className="min-w-56 flex-1">
                <Field label={t({ ar: "رمز القسيمة", en: "Voucher code", fr: "Code du coupon" })} name="code" required dir="ltr" autoComplete="off" placeholder="V-XXXX-XXXX" />
              </div>
              <Submit>{t({ ar: "فعّل", en: "Redeem", fr: "Activer" })}</Submit>
            </form>
            <p className="mt-4 text-[12px] text-muted">{t({ ar: "الدفع عبر CIB وEdahabia وBaridiMob قيد الربط مع مزودي الدفع.", en: "CIB, Edahabia and BaridiMob payments are being connected with the payment providers.", fr: "Les paiements CIB, Edahabia et BaridiMob sont en cours d'intégration." })}</p>
          </Panel>
        </div>

        <Panel title={t({ ar: "السجل", en: "History", fr: "Historique" })}>
          <DataTable
            columns={[t({ ar: "الخطة", en: "Plan", fr: "Offre" }), t({ ar: "الحالة", en: "Status", fr: "Statut" }), t({ ar: "من", en: "From", fr: "Du" }), t({ ar: "إلى", en: "To", fr: "Au" }), t({ ar: "الطريقة", en: "Method", fr: "Moyen" })]}
            empty={t({ ar: "أنت على الخطة المجانية.", en: "You are on the free plan.", fr: "Vous êtes sur l'offre gratuite." })}
            rows={subs.map((s) => [t(PLAN_NAMES[s.plan]), s.status, date(s.startsAt), date(s.endsAt), s.method ?? "—"])}
          />
        </Panel>
      </Page>
      </LearnShell>
    </>
  );
}
