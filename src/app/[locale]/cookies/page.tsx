import type { Metadata } from "next";
import { LegalDoc } from "@/components/LegalDoc";
import { cookiePolicy } from "@/lib/content/pages";
import { pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/cookies">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, cookiePolicy.title) };
}

export default async function CookiesPage({ params }: PageProps<"/[locale]/cookies">) {
  const { locale } = await params;
  return <LegalDoc doc={cookiePolicy} locale={locale} current="/cookies" />;
}
