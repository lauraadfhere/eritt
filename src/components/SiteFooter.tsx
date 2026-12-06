import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { contact } from "@/lib/content/public";
import Logo from "./Logo";

const columns = [
  { heading: "learn", links: ["path", "professions", "howItWorks", "references", "certificates"] },
  { heading: "platform", links: ["about", "pricing", "partnerships", "contact"] },
  { heading: "legal", links: ["terms", "privacy", "verify"] },
] as const;

const hrefs: Record<string, string> = {
  path: "/path",
  professions: "/professions",
  howItWorks: "/how-it-works",
  references: "/references",
  certificates: "/certificates",
  about: "/about",
  pricing: "/pricing",
  partnerships: "/partnerships",
  contact: "/contact",
  terms: "/terms",
  privacy: "/privacy",
  verify: "/certificates/verify",
};

export default async function SiteFooter({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "Footer" });

  return (
    <footer className="bg-header text-white">
      <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-14">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{t("blurb")}</p>
            <Link
              href="/register"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#002c91] px-5 py-2.5 text-sm font-bold text-header transition hover:bg-[#001d63]"
            >
              {t("cta")}
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="h-4 w-4 rtl:rotate-180"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <p className="mt-5 text-sm text-white/70">
              <span className="me-2 text-white/50">{t("contactLabel")}</span>
              <a
                href={`mailto:${contact.email}`}
                dir="ltr"
                className="underline decoration-white/30 underline-offset-4 transition hover:decoration-[#002c91]"
              >
                {contact.email}
              </a>
            </p>
          </div>

          <nav className="grid gap-8 sm:grid-cols-3" aria-label={t("navLabel")}>
            {columns.map((col) => (
              <div key={col.heading}>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#002c91]">
                  {t(`columns.${col.heading}`)}
                </h2>
                <ul className="mt-3 space-y-1 text-[15px]">
                  {col.links.map((link) => (
                    <li key={link}>
                      <Link
                        href={hrefs[link]}
                        className="inline-block py-1.5 text-white/80 transition hover:text-white hover:underline hover:decoration-[#002c91] hover:underline-offset-4"
                      >
                        {t(`links.${link}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 I love English · {t("rights")}</p>
          <p>{t("note")}</p>
        </div>
      </div>
    </footer>
  );
}
