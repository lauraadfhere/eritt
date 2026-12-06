import type { Metadata } from "next";
import { LegalDoc } from "@/components/LegalDoc";
import { refundPolicy } from "@/lib/content/pages";
import { pick } from "@/lib/content/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/refund">): Promise<Metadata> {
  const { locale } = await params;
  return { title: pick(locale, refundPolicy.title) };
}

export default async function RefundPage({ params }: PageProps<"/[locale]/refund">) {
  const { locale } = await params;
  return <LegalDoc doc={refundPolicy} locale={locale} current="/refund" />;
}
