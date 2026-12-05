import type { Metadata } from "next";
import { Badge, Callout, DataTable, Field, Page, Panel, Select, Submit } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";
import { issueCertificate, revokeCertificate } from "@/lib/actions/roles";
import { Query, list } from "@/lib/db";
import type { Certificate, Profile } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/certificates">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "الشهادات", en: "Certificates", fr: "Certificats" }) };
}

export default async function AdminCertificatesPage({ params, searchParams }: PageProps<"/[locale]/admin/certificates">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  await requirePermission("cert.issue");
  const q = String(sp.q ?? "").trim().slice(0, 60);
  const [certs, candidates] = await Promise.all([
    list<Certificate>("certificates", [Query.orderDesc("$createdAt"), Query.limit(50)]),
    q ? list<Profile>("profiles", [Query.search("name", q), Query.limit(10)]).catch(() => list<Profile>("profiles", [Query.startsWith("name", q), Query.limit(10)])) : Promise.resolve([]),
  ]);

  return (
    <>
      <HeroBanner title={t({ ar: "الشهادات", en: "Certificates", fr: "Certificats" })} description={t({ ar: "تُصدَر شهادات الإتمام آلياً. شهادات المستوى الموثّق تصدر هنا بعد تقييم مراقَب ومراجعة أستاذ (W07).", en: "Completion certificates are issued automatically. Verified level certificates are issued here after a supervised assessment and teacher review (W07).", fr: "Les certificats de parcours sont automatiques. Les niveaux vérifiés sont délivrés ici après évaluation surveillée." })} />
      <AreaNav area="admin" active="/admin/certificates" />
      <Page>
        {sp.issued && <Callout tone="success">{t({ ar: "صدرت الشهادة برمز", en: "Certificate issued with code", fr: "Certificat délivré, code" })} <span dir="ltr" className="font-semibold">{String(sp.issued)}</span></Callout>}
        {sp.error && <Callout tone="warn">{t({ ar: "اختر متعلماً ومستوى، واكتب سبب الإلغاء عند الإلغاء.", en: "Choose a learner and a level, and give a reason when revoking.", fr: "Choisissez un apprenant et un niveau ; motivez toute révocation." })}</Callout>}

        <Panel title={t({ ar: "إصدار شهادة مستوى موثّق", en: "Issue a verified level certificate", fr: "Délivrer un niveau vérifié" })}>
          <form className="flex flex-wrap items-end gap-3">
            <div className="min-w-60 flex-1"><Field label={t({ ar: "ابحث عن متعلم بالاسم", en: "Find a learner by name", fr: "Chercher un apprenant" })} name="q" defaultValue={q} /></div>
            <Submit variant="secondary">{t({ ar: "بحث", en: "Search", fr: "Rechercher" })}</Submit>
          </form>
          {q && (
            <ul className="mt-4 divide-y divide-rule border-y border-rule bg-white">
              {candidates.length === 0 && <li className="px-3 py-3 text-[14px] text-muted">{t({ ar: "لا نتائج.", en: "No results.", fr: "Aucun résultat." })}</li>}
              {candidates.map((p) => (
                <li key={p.$id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
                  <span className="text-[14px]">{p.name} · {p.cefrCurrent ?? "—"}</span>
                  <form action={issueCertificate} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="profileId" value={p.$id} />
                    <Select label={t({ ar: "المستوى", en: "Level", fr: "Niveau" })} name="level" defaultValue={p.cefrCurrent ?? "A1"} options={["A1", "A2", "B1", "B2", "C1"].map((l) => ({ value: l, label: l }))} />
                    <label className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" name="proctored" defaultChecked className="size-4 accent-[var(--color-brand)]" />{t({ ar: "مراقَب", en: "Proctored", fr: "Surveillé" })}</label>
                    <Submit size="sm">{t({ ar: "أصدر", en: "Issue", fr: "Délivrer" })}</Submit>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <DataTable
          columns={[t({ ar: "الرمز", en: "Code", fr: "Code" }), t({ ar: "الاسم", en: "Holder", fr: "Titulaire" }), t({ ar: "النوع", en: "Type", fr: "Type" }), "CEFR", t({ ar: "الحالة", en: "Status", fr: "Statut" }), ""]}
          empty={t({ ar: "لا شهادات بعد.", en: "No certificates yet.", fr: "Aucun certificat." })}
          rows={certs.map((c) => [
            <span key="c" dir="ltr" className="font-semibold">{c.code}</span>,
            c.holderName,
            c.type === "completion" ? t({ ar: "إتمام", en: "Completion", fr: "Parcours" }) : t({ ar: "مستوى موثّق", en: "Verified level", fr: "Niveau vérifié" }),
            c.level,
            <Badge key="s" tone={c.status === "valid" ? "brand" : "danger"}>{c.status}</Badge>,
            c.status === "valid" ? (
              <form key="r" action={revokeCertificate} className="flex items-center gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={c.$id} />
                <label className="sr-only" htmlFor={`reason-${c.$id}`}>{t({ ar: "سبب الإلغاء", en: "Reason", fr: "Motif" })}</label>
                <input id={`reason-${c.$id}`} name="reason" required placeholder={t({ ar: "السبب", en: "Reason", fr: "Motif" })} className="min-h-8 w-32 border border-[#b5b5b5] px-2 text-[13px]" />
                <Submit size="sm" variant="danger">{t({ ar: "ألغِ", en: "Revoke", fr: "Révoquer" })}</Submit>
              </form>
            ) : (
              <span key="r" className="text-[12px] text-muted">{c.revokedReason}</span>
            ),
          ])}
        />
      </Page>
    </>
  );
}
