import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink, Callout, Page, PageHeader } from "@/components/ui";
import { TicketForm } from "@/components/forms/TicketForm";
import { contact } from "@/lib/content/public";
import { localize, pick } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${pick(locale, contact.title)} · I love English` };
}

export default async function ContactPage({
  params,
  searchParams,
}: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  const { sent } = await searchParams;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "مساعدة", en: "Help" })}
        title={t(contact.title)}
        subtitle={t(contact.subtitle)}
      />

      <Page>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <section>
            <h2 className="text-xl font-bold text-primary-dark sm:text-2xl">
              {t({ ar: "الأسئلة الشائعة", en: "Frequently asked questions" })}
            </h2>
            <div className="mt-5 divide-y divide-line rounded-2xl border border-line">
              {contact.faq.map((item) => (
                <details key={item.q.en} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-bold text-primary-dark">
                    {t(item.q)}
                    <span
                      aria-hidden
                      className="mt-0.5 shrink-0 text-muted transition group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{t(item.a)}</p>
                </details>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-panel p-5">
              <h2 className="font-bold text-primary-dark">{t({ ar: "معلومات الاتصال", en: "Contact details" })}</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t({ ar: "البريد الإلكتروني", en: "Email" })}
                  </dt>
                  <dd className="mt-1 font-semibold" dir="ltr">{contact.email}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {t({ ar: "أوقات الرد", en: "Reply hours" })}
                  </dt>
                  <dd className="mt-1">{t(contact.hours)}</dd>
                </div>
              </dl>
            </div>
            <Callout tone="info" title={t({ ar: "قبل أن تكتب", en: "Before you write" })}>
              {t({
                ar: "لمشكلة في الحساب أو الدفع، اذكر البريد المستخدم في التسجيل. لبلاغ عن درس، اذكر اسم الدرس ورقم السؤال.",
                en: "For an account or payment issue, include the email you registered with. For a lesson report, include the lesson name and question number.",
              })}
            </Callout>
            <ButtonLink href="/how-it-works" variant="secondary">
              {t({ ar: "كيف تعمل المنصة", en: "How it works" })}
            </ButtonLink>
          </aside>
        </div>

        <section className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
          <h2 className="text-xl font-bold text-primary-dark">{t(contact.formTitle)}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{t(contact.formIntro)}</p>
          <div className="mt-6">
            <TicketForm locale={locale} back="/contact" sent={sent === "1"} />
          </div>
        </section>
      </Page>
    </>
  );
}
