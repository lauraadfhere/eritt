import type { Metadata } from "next";
import { Badge, Callout, DataTable, Field, Page, Panel, Select, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { generateVouchers, voidVoucher } from "@/lib/actions/roles";
import { Query, count, list } from "@/lib/db";
import type { Voucher } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/vouchers">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "القسائم", en: "Vouchers", fr: "Coupons" }) };
}

export default async function VouchersPage({ params, searchParams }: PageProps<"/[locale]/admin/vouchers">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  await requirePermission("voucher.generate");
  const batch = String(sp.batch ?? "");
  const [vouchers, unused, redeemed] = await Promise.all([
    list<Voucher>("vouchers", [...(batch ? [Query.equal("batch", batch)] : []), Query.orderDesc("$createdAt"), Query.limit(100)]),
    count("vouchers", [Query.equal("status", "unused")]),
    count("vouchers", [Query.equal("status", "redeemed")]),
  ]);

  return (
    <>
      <HeroBanner title={t({ ar: "القسائم المدفوعة مسبقاً", en: "Prepaid vouchers", fr: "Coupons prépayés" })} description={t({ ar: `${unused} غير مستعملة · ${redeemed} مفعّلة. للبيع نقداً لدى البائعين المعتمدين (W05).`, en: `${unused} unused · ${redeemed} redeemed. Sold for cash by authorised resellers (W05).`, fr: `${unused} disponibles · ${redeemed} utilisés.` })} />
      <AreaNav area="admin" active="/admin/vouchers" />
      <Page>
        {batch && <Callout tone="success">{t({ ar: "أُنشئت الدفعة", en: "Batch created", fr: "Lot créé" })}: <span dir="ltr" className="font-semibold">{batch}</span></Callout>}
        <Panel title={t({ ar: "دفعة جديدة", en: "New batch", fr: "Nouveau lot" })}>
          <form action={generateVouchers} className="grid gap-4 sm:grid-cols-4 sm:items-end">
            <input type="hidden" name="locale" value={locale} />
            <Select label={t({ ar: "الخطة", en: "Plan", fr: "Offre" })} name="plan" options={[{ value: "plus", label: "Plus" }, { value: "pro", label: "Pro" }, { value: "family", label: "Family" }]} />
            <Select label={t({ ar: "المدة", en: "Duration", fr: "Durée" })} name="days" defaultValue="30" options={[7, 30, 90, 365].map((d) => ({ value: String(d), label: t({ ar: `${d} يوماً`, en: `${d} days`, fr: `${d} jours` }) }))} />
            <Field label={t({ ar: "العدد (حتى ٥٠)", en: "Quantity (max 50)", fr: "Quantité (max 50)" })} name="quantity" type="number" min={1} max={50} defaultValue={10} />
            <Field label={t({ ar: "اسم الدفعة", en: "Batch name", fr: "Nom du lot" })} name="batch" placeholder="ORAN-2026-12" />
            <div className="sm:col-span-4"><Submit>{t({ ar: "أنشئ القسائم", en: "Generate vouchers", fr: "Générer" })}</Submit></div>
          </form>
        </Panel>
        <DataTable
          columns={[t({ ar: "الرمز", en: "Code", fr: "Code" }), t({ ar: "الخطة", en: "Plan", fr: "Offre" }), t({ ar: "المدة", en: "Days", fr: "Jours" }), t({ ar: "الدفعة", en: "Batch", fr: "Lot" }), t({ ar: "الحالة", en: "Status", fr: "Statut" }), ""]}
          empty={t({ ar: "لا قسائم بعد.", en: "No vouchers yet.", fr: "Aucun coupon." })}
          rows={vouchers.map((v) => [
            <span key="c" dir="ltr" className="font-semibold tracking-wide">{v.code}</span>,
            v.plan,
            String(v.days),
            v.batch ?? "—",
            <Badge key="s" tone={v.status === "unused" ? "info" : v.status === "redeemed" ? "brand" : "muted"}>{v.status}</Badge>,
            v.status === "unused" ? (
              <form key="v" action={voidVoucher}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={v.$id} />
                <button type="submit" className="text-[13px] text-danger underline">{t({ ar: "إبطال", en: "Void", fr: "Annuler" })}</button>
              </form>
            ) : (
              <span key="v" className="text-[12px] text-muted">{v.redeemedAt ? new Date(v.redeemedAt).toLocaleDateString(locale) : ""}</span>
            ),
          ])}
        />
      </Page>
    </>
  );
}
