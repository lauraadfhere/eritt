import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Callout, Card, CardGrid, Page, PageHeader } from "@/components/ui";
import { LearnShell } from "@/components/learn/LearnShell";
import { references } from "@/lib/content/public";
import { localize } from "@/lib/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/references">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${localize(locale)({ ar: "مراجع موثوقة", en: "Trusted references" })} · I love English` };
}

export default async function ReferencesPage({ params }: PageProps<"/[locale]/references">) {
  const { locale } = await params;
  const t = localize(locale);
  const nav = await getTranslations({ locale, namespace: "Nav" });

  return (
    <>
      <PageHeader
        backLabel={nav("home")}
        eyebrow={t({ ar: "تعلّم من مصادر معروفة", en: "Learn from known sources" })}
        title={t({ ar: "المراجع", en: "References" })}
        subtitle={t({
          ar: "قواميس ومصادر تعليمية نعتمد عليها في المحتوى. الروابط تفتح مواقع خارجية في تبويب جديد.",
          en: "Dictionaries and learning sources we rely on for the content. Links open external sites in a new tab.",
        })}
      />

      <LearnShell>

      <Page>
        <CardGrid cols={2}>
          {references.map((reference) => (
            <Card key={reference.name}>
              <p className="text-xs font-bold uppercase tracking-wide text-teal">{t(reference.kind)}</p>
              <h2 className="mt-1 text-lg font-bold text-primary-dark">{reference.name}</h2>
              <p className="mt-2 text-sm text-muted">{t(reference.note)}</p>
              <div className="mt-4">
                <a
                  href={reference.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-sm font-bold text-primary underline underline-offset-4"
                >
                  {t({ ar: "زيارة الموقع", en: "Visit the site" })}
                </a>
              </div>
            </Card>
          ))}
        </CardGrid>

        <Callout tone="note">
          {t({
            ar: "نكتب محتوانا بأنفسنا ولا ننسخ من هذه المواقع. نستخدمها للتحقق من المعاني والمستويات قبل النشر.",
            en: "We write our own content and do not copy from these sites. We use them to check meanings and levels before publishing.",
          })}
        </Callout>
      </Page>
      </LearnShell>
    </>
  );
}
