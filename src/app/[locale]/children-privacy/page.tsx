import type { Metadata } from "next";
import { LegalDoc } from "@/components/LegalDoc";
import { childrenPolicy } from "@/lib/content/pages";
import { pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/children-privacy">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, childrenPolicy.title) };
}

export default async function ChildrenPrivacyPage({ params }: PageProps<"/[locale]/children-privacy">) {
  const { locale } = await params;
  return <LegalDoc doc={childrenPolicy} locale={locale} current="/children-privacy" />;
}
