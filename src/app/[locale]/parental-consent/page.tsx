import type { Metadata } from "next";
import { LegalDoc } from "@/components/LegalDoc";
import { parentalConsent } from "@/lib/content/pages";
import { pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/parental-consent">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, parentalConsent.title) };
}

export default async function ParentalConsentPage({ params }: PageProps<"/[locale]/parental-consent">) {
  const { locale } = await params;
  return <LegalDoc doc={parentalConsent} locale={locale} current="/parental-consent" />;
}
