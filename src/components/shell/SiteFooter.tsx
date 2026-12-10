import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Logo from "@/components/Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { localize } from "@/lib/content/types";

const linkClass = "text-ink/65 transition hover:text-link hover:underline";

export async function SiteFooter() {
  const locale = await getLocale();
  const t = localize(locale);
  const columns = [
    {
      title: t({ ar: "دروس الإنجليزية", en: "English courses", fr: "Cours d'anglais" }),
      links: [
        ["/lessons", t({ ar: "مكتبة الدروس", en: "Lesson library", fr: "Bibliothèque de leçons" })],
        ["/course", t({ ar: "المنهج الكامل", en: "Full course", fr: "Cours complet" })],
        ["/tracks", t({ ar: "المسارات التعليمية", en: "Learning tracks", fr: "Parcours" })],
        ["/ages", t({ ar: "حسب العمر", en: "Paths by age", fr: "Par âge" })],
        ["/professions", t({ ar: "المهن والحرف", en: "Professions and trades", fr: "Métiers" })],
        ["/levels", t({ ar: "المستويات والمنهج", en: "Levels and curriculum", fr: "Niveaux" })],
        ["/tests", t({ ar: "التمارين والاختبارات", en: "Exercises and tests", fr: "Exercices et tests" })],
        ["/library", t({ ar: "المكتبة والقاموس", en: "Library and dictionary", fr: "Bibliothèque" })],
      ],
    },
    {
      title: t({ ar: "عن المنصة", en: "About", fr: "À propos" }),
      links: [
        ["/about", t({ ar: "قصتنا", en: "Our story", fr: "Notre histoire" })],
        ["/how-it-works", t({ ar: "كيف نعمل", en: "How it works", fr: "Fonctionnement" })],
        ["/learning-modes", t({ ar: "أوضاع التعلّم", en: "Learning modes", fr: "Modes d'apprentissage" })],
        ["/key-ideas", t({ ar: "الأفكار الأساسية", en: "Key ideas", fr: "Idées clés" })],
        ["/blog", t({ ar: "المدوّنة", en: "Blog", fr: "Blog" })],
        ["/certificates/verify", t({ ar: "تحقق من شهادة", en: "Verify a certificate", fr: "Vérifier un certificat" })],
      ],
    },
    {
      title: t({ ar: "انضم إلينا", en: "Join", fr: "Rejoindre" }),
      links: [
        ["/pricing", t({ ar: "الأسعار والخطط", en: "Plans and pricing", fr: "Tarifs" })],
        ["/level-test", t({ ar: "اختبار المستوى", en: "Level test", fr: "Test de niveau" })],
        ["/parent", t({ ar: "للأولياء", en: "For parents", fr: "Pour les parents" })],
        ["/teach", t({ ar: "للأساتذة", en: "For teachers", fr: "Pour les enseignants" })],
        ["/partnerships", t({ ar: "للمدارس والشركاء", en: "Schools and partners", fr: "Écoles et partenaires" })],
      ],
    },
    {
      title: t({ ar: "الدعم", en: "Support", fr: "Assistance" }),
      links: [
        ["/help", t({ ar: "الأسئلة الشائعة", en: "FAQ and help", fr: "FAQ et aide" })],
        ["/contact", t({ ar: "اتصل بنا", en: "Contact us", fr: "Nous contacter" })],
        ["/references", t({ ar: "المراجع", en: "References", fr: "Références" })],
        ["/refund", t({ ar: "سياسة الاسترجاع", en: "Refund policy", fr: "Remboursement" })],
        ["/children-privacy", t({ ar: "حماية بيانات الأطفال", en: "Children's data", fr: "Données des enfants" })],
      ],
    },
  ];

  const legalLinks: [string, string][] = [
    ["/privacy", t({ ar: "سياسة الخصوصية", en: "Privacy Policy", fr: "Politique de confidentialité" })],
    ["/terms", t({ ar: "شروط الاستخدام", en: "Terms of Use", fr: "Conditions d'utilisation" })],
    ["/refund", t({ ar: "سياسة الاسترجاع", en: "Refund Policy", fr: "Politique de remboursement" })],
    ["/cookies", t({ ar: "ملفات الارتباط", en: "Cookie Policy", fr: "Politique des cookies" })],
    ["/parental-consent", t({ ar: "موافقة الولي", en: "Parental Consent", fr: "Consentement parental" })],
    ["/certificates/verify", t({ ar: "تحقق من شهادة", en: "Verify a Certificate", fr: "Vérifier un certificat" })],
  ];

  return (
    <footer className="mt-auto">
      {/* Signature sun strip — the brand closes the page the way it opened it */}
      <div className="h-1.5 bg-sun" aria-hidden />
      <div className="bg-panel">
        <div className="mx-auto grid max-w-[1200px] gap-x-8 gap-y-10 px-6 py-12 text-[13px] sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[34ch] text-[13px] leading-[1.7] text-ink/65">
              {t({
                ar: "منصة جزائرية لتعلّم الإنجليزية انطلاقاً من العربية والفرنسية: دروس قصيرة من الحياة اليومية في الجزائر، بمستوى CEFR واضح.",
                en: "An Algerian platform for learning English from Arabic and French: short lessons from everyday Algerian life, on a clear CEFR scale.",
                fr: "Une plateforme algérienne pour apprendre l'anglais depuis l'arabe et le français : des leçons courtes tirées de la vie en Algérie, sur l'échelle CECRL.",
              })}
            </p>
            <div className="mt-5">
              <LanguageSwitcher />
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="mb-4 text-[13px] font-bold text-ink">{col.title}</h2>
              <ul className="space-y-2">
                {col.links.map(([href, label]) => (
                  <li key={href + label}>
                    <Link href={href} className={linkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      {/* Legal strip — light, small-print style */}
      <div className="border-t border-line bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-7 text-[12.5px] leading-[1.9] text-ink/60">
          <p>
            {t({
              ar: "I Love English — منصة جزائرية رسمية لتعلّم الإنجليزية. الطريقة الأبسط لتعلّم لغة جديدة.",
              en: "I Love English — the Algerian English-learning platform. The simplest way to learn a new language.",
              fr: "I Love English — la plateforme algérienne d'apprentissage de l'anglais. La façon la plus simple d'apprendre une langue.",
            })}
          </p>
          <nav aria-label="Legal" className="mt-3 flex flex-wrap items-center gap-y-1">
            {legalLinks.map(([href, label], i) => (
              <span key={href + label + i} className="inline-flex items-center">
                {i > 0 && <span className="mx-2 text-ink/25" aria-hidden>|</span>}
                <Link href={href} className="font-semibold text-link transition hover:underline">
                  {label}
                </Link>
              </span>
            ))}
          </nav>
          <p className="mt-3">
            © 2024–{new Date().getFullYear()} Eritt Ltd.{" "}
            {t({
              ar: "I Love English منتج تابع لشركة Eritt Ltd، الجزائر. جميع الحقوق محفوظة. علامتا «I Love English» و«ILE» علامتان تجاريتان مسجّلتان لشركة Eritt Ltd. تخضع جميع الدروس لمراجعة أساتذة معتمدين قبل النشر.",
              en: "I Love English is a product of Eritt Ltd, Algiers. All rights reserved. “I Love English” and the ILE mark are trademarks of Eritt Ltd. Every lesson is reviewed by certified teachers before publication.",
              fr: "I Love English est un produit d'Eritt Ltd, Alger. Tous droits réservés. « I Love English » et la marque ILE sont des marques déposées d'Eritt Ltd. Chaque leçon est relue par des enseignants certifiés avant publication.",
            })}
          </p>
        </div>
      </div>
    </footer>
  );
}
