import type { Metadata } from "next";
import { Callout, Page } from "@/components/ui";
import { HeroBanner } from "@/components/shell/HeroBanner";
import { AreaNav } from "@/components/roles/AreaNav";
import { ContentForm } from "@/components/roles/ContentForm";
import { requirePermission } from "@/lib/session";
import { localize } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/studio/new">): Promise<Metadata> {
  const { locale } = await params;
  return { title: localize(locale)({ ar: "درس جديد", en: "New lesson", fr: "Nouvelle leçon" }) };
}

export default async function NewContentPage({ params, searchParams }: PageProps<"/[locale]/studio/new">) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = localize(locale);
  await requirePermission("content.draft");
  return (
    <>
      <HeroBanner title={t({ ar: "درس جديد", en: "New lesson", fr: "Nouvelle leçon" })} description={t({ ar: "اكتب الدرس بنفس الخطوات الثماني للمكتبة، ثم أرسله للمراجعة.", en: "Write the lesson in the library's eight-step format, then send it for review.", fr: "Rédigez la leçon en huit étapes, puis envoyez-la en relecture." })} />
      <AreaNav area="studio" active="/studio/new" />
      <Page>
        {sp.error && <Callout tone="warn">{t({ ar: "العنوان مطلوب.", en: "A title is required.", fr: "Titre requis." })}</Callout>}
        <ContentForm editable />
      </Page>
    </>
  );
}
