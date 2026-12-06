import { Link } from "@/i18n/navigation";
import { Page, PageHeader } from "@/components/ui";
import { localize, type Localized } from "@/lib/content/types";

type Doc = { title: Localized; subtitle: Localized; updated: Localized; sections: { title: Localized; body: Localized }[] };

const LEGAL_LINKS: [string, Localized][] = [
  ["/privacy", { ar: "سياسة الخصوصية", en: "Privacy policy", fr: "Confidentialité" }],
  ["/terms", { ar: "شروط الاستخدام", en: "Terms of use", fr: "Conditions d'utilisation" }],
  ["/refund", { ar: "سياسة الاسترجاع", en: "Refund policy", fr: "Remboursement" }],
  ["/cookies", { ar: "ملفات الارتباط", en: "Cookie policy", fr: "Cookies" }],
  ["/children-privacy", { ar: "بيانات الأطفال", en: "Children's data", fr: "Données des enfants" }],
  ["/parental-consent", { ar: "موافقة الولي", en: "Parental consent", fr: "Consentement parental" }],
];

// Shared layout for the §4.19 legal pages: numbered sections + a sidebar
// linking every legal document so readers can move between them.
export function LegalDoc({ doc, locale, current }: { doc: Doc; locale: string; current: string }) {
  const t = localize(locale);
  return (
    <>
      <PageHeader title={t(doc.title)} subtitle={t(doc.subtitle)} />
      <Page>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="max-w-3xl">
            <p className="text-[13px] font-semibold text-muted">{t(doc.updated)}</p>
            <ol className="mt-6 space-y-7">
              {doc.sections.map((s, i) => (
                <li key={s.title.en} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center bg-sun font-display text-[15px] font-bold text-ink" dir="ltr">
                    {i + 1}
                  </span>
                  <div>
                    <h2 className="font-display text-[19px] font-bold text-ink">{t(s.title)}</h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{t(s.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-10 border-t border-rule pt-5 text-[14px] text-muted">
              {t({ ar: "سؤال؟", en: "A question?", fr: "Une question ?" })}{" "}
              <Link href="/contact" className="font-semibold text-link hover:underline">
                {t({ ar: "تواصل معنا", en: "Contact us", fr: "Contactez-nous" })}
              </Link>
            </p>
          </div>
          <nav aria-label={t({ ar: "الوثائق القانونية", en: "Legal documents", fr: "Documents légaux" })} className="h-fit border-s-4 border-sun ps-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{t({ ar: "قانوني", en: "Legal", fr: "Légal" })}</p>
            <ul className="mt-3 space-y-2 text-[14px]">
              {LEGAL_LINKS.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={href === current ? "page" : undefined}
                    className={href === current ? "font-bold text-ink" : "text-muted hover:text-link hover:underline"}
                  >
                    {t(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Page>
    </>
  );
}
