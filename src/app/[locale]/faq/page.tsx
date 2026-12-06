import { redirect } from "@/i18n/navigation";

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  redirect({ href: "/help", locale });
}
