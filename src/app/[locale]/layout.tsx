import type { Metadata, Viewport } from "next";
import { Inter, IBM_Plex_Sans_Arabic, Zilla_Slab } from "next/font/google";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { SiteHeader, type HeaderUser } from "@/components/shell/SiteHeader";
import { CookieBanner } from "@/components/CookieBanner";
import { SiteFooter } from "@/components/shell/SiteFooter";
import ScrollControls from "@/components/ScrollControls";
import { getSession, getUser } from "@/lib/session";
import { ROLES, staffAreas } from "@/lib/rbac";
import { safe, unreadCount } from "@/lib/db";
import { pick } from "@/lib/content/types";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

const latin = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-latin",
  display: "swap",
});

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

// Slab display voice for headlines — the Postmark-style serif in the brief.
const display = Zilla_Slab({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-slab",
  display: "swap",
});

// Hand-drawn script for short accent words in headings.
const hand = localFont({
  src: "../../../public/Fontlogo/Libertinage.ttf",
  variable: "--font-libertinage",
  display: "swap",
});

// Primary UI voice — condensed face used for navlinks and general elements.
const extern = localFont({
  src: "../../../public/fontextern.woff2",
  variable: "--font-extern",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return { metadataBase: new URL(SITE_URL) };
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("title"), template: `%s · ${SITE_NAME}` },
    description: t("description"),
    applicationName: SITE_NAME,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])) },
  };
}

export const viewport: Viewport = { themeColor: "#000000" };

async function headerUser(locale: string): Promise<HeaderUser | null> {
  const user = await getUser();
  if (!user) return null;
  const [session, unread] = await Promise.all([safe(() => getSession(), null), unreadCount(user.id)]);
  const primary = [...user.roles].sort((a, b) => Number(ROLES[b].staff) - Number(ROLES[a].staff))[0];
  return {
    name: session?.active.name ?? user.name,
    avatarFileId: session?.active.avatarFileId ?? null,
    roleLabel: pick(locale, ROLES[primary].name),
    home: "/dashboard",
    unread,
    areas: staffAreas(user.roles).map((a) => ({ href: a.href, label: pick(locale, a.label) })),
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await headerUser(locale);

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${extern.variable} ${latin.variable} ${arabic.variable} ${display.variable} ${hand.variable} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <NextIntlClientProvider>
          <a href="#main" className="sr-only z-[70] bg-white px-3 py-2 text-text focus:not-sr-only focus:fixed focus:top-2 focus:start-2">
            {pick(locale, { ar: "تخطَّ إلى المحتوى", en: "Skip to content", fr: "Aller au contenu" })}
          </a>
          <SiteHeader user={user} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <CookieBanner />
          <ScrollControls />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
