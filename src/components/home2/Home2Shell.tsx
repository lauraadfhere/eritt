'use client';

import { useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Link, useRouter } from '@/i18n/navigation';
import { AccountControl } from '@/components/auth/AccountControl';
import { useAuth } from '@/components/auth/AuthProvider';
import { Home2LanguageSwitcher } from '@/components/layout/Home2LanguageSwitcher';

const TRANSLATIONS = {
  en: {
    nav: { home: 'Home', requestConsultation: 'Request Consultation', findDoctors: 'Find Doctors', medicalRecords: 'Medical Records', about: 'About', contact: 'Contact' },
    hero: { 
      titlePrefix: 'Healthcare Expertise, ',
      titleHighlight: 'Anywhere. Anytime.',
      subtitle: 'Submit your medical documents, connect with verified doctors, and receive professional medical guidance remotely without the need for physical visits.' 
    },
    cta: { submitCase: 'Submit Case', requestConsultation: 'Request Consultation' },
    header: { join: 'Join' },
    footer: { tagline: 'Remote patient diagnosis and healthcare at your fingertips.', copyright: 'Copyright. All rights reserved 2026' }
  },
  ar: {
    nav: { home: 'الرئيسية', requestConsultation: 'طلب استشارة', findDoctors: 'البحث عن أطباء', medicalRecords: 'السجلات الطبية', about: 'حول', contact: 'اتصل بنا' },
    hero: { 
      titlePrefix: 'خبرة طبية، ',
      titleHighlight: 'في أي مكان. في أي وقت.',
      subtitle: 'قم بتحميل مستنداتك الطبية، واتصل بأطباء محققين، واحصل على إرشادات طبية احترافية عن بعد بدون الحاجة للزيارات الشخصية.' 
    },
    cta: { submitCase: 'تقديم الحالة', requestConsultation: 'طلب استشارة' },
    header: { join: 'انضم' },
    footer: { tagline: 'التشخيص الطبي عن بعد والرعاية الصحية في متناول يديك.', copyright: 'حقوق النشر. جميع الحقوق محفوظة 2026' }
  },
  fr: {
    nav: { home: 'Accueil', requestConsultation: 'Demander une Consultation', findDoctors: 'Trouver des Médecins', medicalRecords: 'Dossiers Médicaux', about: 'À Propos', contact: 'Contact' },
    hero: { 
      titlePrefix: 'Expertise Médicale, ',
      titleHighlight: 'N\'importe Où. N\'importe Quand.',
      subtitle: 'Soumettez vos documents médicaux, connectez-vous avec des médecins vérifiés et recevez des conseils médicaux professionnels à distance sans besoin de visites en personne.' 
    },
    cta: { submitCase: 'Soumettre un Cas', requestConsultation: 'Demander une Consultation' },
    header: { join: 'Rejoindre' },
    footer: { tagline: 'Diagnostic de patients à distance et soins de santé à votre portée.', copyright: 'Droits d\'auteur. Tous droits réservés 2026' }
  }
};

const NAV = [
  { href: '/', label: 'nav.home' },
  { href: '/patient/consultation/new', label: 'nav.requestConsultation' },
  { href: '/doctors', label: 'nav.findDoctors' },
  { href: '/patient/medical-records', label: 'nav.medicalRecords' },
  { href: '/about', label: 'nav.about' },
  { href: '/contact', label: 'nav.contact' },
] as const;

/** Healthcare hero header with healthcare branding */
export function Home2Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { openSignIn } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dotsMenuOpen, setDotsMenuOpen] = useState(false);

  // Detect current locale from pathname
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/en/';
  const localeMatch = pathname.match(/^\/(en|ar|fr)(\/|$)/);
  const locale = (localeMatch ? localeMatch[1] : 'en') as 'en' | 'ar' | 'fr';
  const t = TRANSLATIONS[locale];

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const menuItems = [
    { 
      title: 'Find a Doctor', 
      desc: 'Search doctors by specialty, language, country', 
      href: '/doctors',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    { 
      title: 'Submit Medical Case', 
      desc: 'Upload documents and describe the medical problem', 
      href: '/patient/consultation/new',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    { 
      title: 'Request Consultation', 
      desc: 'Start a remote consultation request', 
      href: '/patient/consultation/new',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      )
    },
    { 
      title: 'Medical Records', 
      desc: 'Access uploaded reports, prescriptions, and case history', 
      href: '/patient/medical-records',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    { 
      title: 'Appointments', 
      desc: 'View upcoming and previous consultations', 
      href: '/patient/appointments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    },
    { 
      title: 'AI Health Assistant', 
      desc: 'Initial guidance and help navigating the platform', 
      href: '/patient/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      )
    },
    { 
      title: 'Privacy & Security', 
      desc: 'Explain document protection and privacy', 
      href: '/policies',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    },
    { 
      title: 'Global Care', 
      desc: 'Access healthcare professionals internationally', 
      href: '/doctors',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
  ];

  return (
    <div
      className="admin-shell home2-shell min-h-screen bg-gray-50"
      style={{ fontFamily: 'var(--font-walby), system-ui, sans-serif' }}
    >
      <style>{`
        @font-face {
          font-family: 'AlphaLyrae';
          src: url('/fonts/AlphaLyrae-Medium.ttf') format('truetype');
          font-weight: 500;
          font-style: normal;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }

        @keyframes letterCycle {
          0%, 100% { opacity: 0; transform: translateY(10px); }
          10%, 90% { opacity: 1; transform: translateY(0); }
        }

        .hero-heading {
          animation: fadeInUp 0.8s ease-out;
        }

        .hero-subtitle {
          animation: slideInRight 0.8s ease-out 0.2s both;
        }

        .hero-highlight {
          animation: pulse-glow 3s ease-in-out infinite;
          transition: color 0.3s ease;
          display: inline-block;
          position: relative;
        }

        .hero-highlight:hover {
          color: #0a5a76;
        }

        .hero-highlight .letter {
          display: inline-block;
          animation: letterCycle 3s ease-in-out infinite;
        }

        .hero-highlight .letter:nth-child(1) { animation-delay: 0s; }
        .hero-highlight .letter:nth-child(2) { animation-delay: 0.05s; }
        .hero-highlight .letter:nth-child(3) { animation-delay: 0.1s; }
        .hero-highlight .letter:nth-child(4) { animation-delay: 0.15s; }
        .hero-highlight .letter:nth-child(5) { animation-delay: 0.2s; }
        .hero-highlight .letter:nth-child(6) { animation-delay: 0.25s; }
        .hero-highlight .letter:nth-child(7) { animation-delay: 0.3s; }
        .hero-highlight .letter:nth-child(8) { animation-delay: 0.35s; }
        .hero-highlight .letter:nth-child(9) { animation-delay: 0.4s; }
        .hero-highlight .letter:nth-child(10) { animation-delay: 0.45s; }
        .hero-highlight .letter:nth-child(11) { animation-delay: 0.5s; }
        .hero-highlight .letter:nth-child(12) { animation-delay: 0.55s; }
        .hero-highlight .letter:nth-child(13) { animation-delay: 0.6s; }
        .hero-highlight .letter:nth-child(14) { animation-delay: 0.65s; }
        .hero-highlight .letter:nth-child(15) { animation-delay: 0.7s; }
        .hero-highlight .letter:nth-child(16) { animation-delay: 0.75s; }
        .hero-highlight .letter:nth-child(17) { animation-delay: 0.8s; }
        .hero-highlight .letter:nth-child(18) { animation-delay: 0.85s; }

        .dots-dropdown {
          position: relative;
        }

        .dots-button {
          background: none;
          border: none;
          padding: 0.5rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.3s ease;
        }

        .dots-button:hover {
          opacity: 0.7;
        }

        .dots-button img {
          width: 24px;
          height: 24px;
          filter: brightness(0) invert(1);
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 0.5rem);
          right: 0;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          min-width: 280px;
          z-index: 100;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-10px);
          transition: all 0.3s ease;
        }

        .dropdown-menu.show {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .dropdown-item {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #f0f0f0;
          transition: background 0.2s ease;
        }

        .dropdown-item:last-child {
          border-bottom: none;
        }

        .dropdown-item:hover {
          background: #f8f8f8;
        }

        .dropdown-item a {
          display: block;
          color: #333;
          text-decoration: none;
        }

        .dropdown-item-title {
          font-weight: 600;
          font-size: 0.9rem;
          color: #066d8a;
          margin-bottom: 0.15rem;
        }

        .dropdown-item-desc {
          font-size: 0.8rem;
          color: #666;
          line-height: 1.3;
        }
      `}</style>

      <header className="relative z-40 w-full bg-black text-white">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          {/* Navigation Bar */}
          <div className="flex h-16 items-center gap-4 sm:gap-6">
            <BrandLogo
              href="/"
              variant="dark"
              text="Scriband"
              fontSize={36}
              fontWeight={700}
              priority
            />

            <nav
              className="admin-header-nav hidden min-w-0 flex-1 items-center gap-2 overflow-x-auto md:flex"
              aria-label="Main"
            >
              {NAV.map((item) => {
                const key = item.label.split('.')[1] as keyof typeof t.nav;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    className="home2-nav-link text-sm font-medium text-white hover:text-gray-200 transition-colors px-3 py-2"
                  >
                    {t.nav[key]}
                  </Link>
                );
              })}
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Dots Dropdown Menu */}
              <div className="dots-dropdown">
                <button
                  type="button"
                  onClick={() => setDotsMenuOpen(!dotsMenuOpen)}
                  className="dots-button"
                  aria-label="Menu"
                >
                  <img src="/dots.png" alt="Menu" />
                </button>
                <div className={`dropdown-menu ${dotsMenuOpen ? 'show' : ''}`}>
                  {menuItems.map((item) => (
                    <div key={item.title} className="dropdown-item">
                      <Link href={item.href} onClick={() => setDotsMenuOpen(false)}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                          <div style={{ color: '#066d8a', marginTop: '0.15rem' }}>
                            {item.icon}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div className="dropdown-item-title">{item.title}</div>
                            <div className="dropdown-item-desc">{item.desc}</div>
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              <a
                href="https://x.com/scriband"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex p-2 text-white transition-opacity hover:opacity-80"
                aria-label="Follow Scriband on X"
                title="X"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true" width="16" height="16" fill="currentColor">
                  <path d="M12.163 1.5h2.205l-4.818 5.507L15.5 14.5h-4.938l-3.868-5.054L2.3 14.5H.094l5.152-5.891L.5 1.5h5.063l3.495 4.633L12.163 1.5zm-.774 11.668h1.222L4.764 2.76H3.452l7.937 10.408z" />
                </svg>
              </a>

              <div className="header-search home2-header-search hidden sm:block">
                {searchOpen ? (
                  <>
                    <form onSubmit={handleSearch} className="search-form search-form-inline hidden sm:flex">
                      <input
                        type="search"
                        name="q"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search…"
                        autoComplete="off"
                        className="search-input"
                        autoFocus
                      />
                      <button
                        type="button"
                        className="search-close"
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        aria-label="Close search"
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </form>
                    <button
                      type="button"
                      className="search-toggle sm:hidden"
                      onClick={() => setSearchOpen(false)}
                      aria-label="Close search"
                      aria-expanded="true"
                    >
                      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <circle cx="11" cy="11" r="7" />
                        <path d="M20 20L16.65 16.65" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="search-toggle"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Search"
                    aria-expanded="false"
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <circle cx="11" cy="11" r="7" />
                      <path d="M20 20L16.65 16.65" />
                    </svg>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => openSignIn()}
                className="hidden sm:inline-block home2-subscribe rounded-full border border-white px-3 py-1 text-[13px] font-medium tracking-wide text-white transition-colors hover:bg-white hover:text-gray-900 sm:px-4 sm:py-1.5 sm:text-sm"
              >
                {t.header.join}
              </button>

              <div className="hidden sm:block">
                <Home2LanguageSwitcher />
              </div>

              <div className="hidden sm:block">
                <AccountControl compact />
              </div>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-white hover:text-gray-200 transition-colors"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-black border-t border-gray-800">
            <nav className="px-4 py-4 space-y-2">
              {NAV.map((item) => {
                const key = item.label.split('.')[1] as keyof typeof t.nav;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-4 py-3 text-white hover:bg-gray-900 rounded-lg transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t.nav[key]}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Hero Section */}
        <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-10">
          <div className="max-w-3xl">
            <h1 
              className="hero-heading mb-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl"
              style={{
                fontFamily: 'AlphaLyrae, serif',
                color: '#066d8a',
                fontWeight: 500,
              }}
            >
              {t.hero.titlePrefix}
              <span className="hero-highlight" style={{ color: '#066d8a' }}>
                {t.hero.titleHighlight.split('').map((char, i) => (
                  <span key={i} className="letter" style={{ display: 'inline-block' }}>
                    {char}
                  </span>
                ))}
              </span>
            </h1>
            <p 
              className="hero-subtitle text-lg leading-relaxed text-gray-100 sm:text-xl mb-8"
              style={{
                fontFamily: 'AlphaLyrae, serif',
                fontSize: '1.1rem',
                fontWeight: 500,
              }}
            >
              {t.hero.subtitle}
            </p>

            {/* CTA Links */}
            <div className="hero-subtitle flex flex-col sm:flex-row gap-6 items-start">
              <Link href="/patient/consultation/new">
                <span 
                  className="inline-flex items-center text-lg font-bold transition-all duration-300 hover:opacity-80 group"
                  style={{
                    color: '#066d8a',
                    textDecoration: 'underline',
                  }}
                >
                  {t.cta.submitCase}
                  <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300" 
                    style={{ color: '#066d8a', transform: 'rotate(-45deg)' }}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>

              <Link href="/patient/consultation/new">
                <span 
                  className="inline-flex items-center text-lg font-bold transition-all duration-300 hover:opacity-80 group"
                  style={{
                    color: '#066d8a',
                    textDecoration: 'underline',
                  }}
                >
                  {t.cta.requestConsultation}
                  <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300" 
                    style={{ color: '#066d8a', transform: 'rotate(-45deg)' }}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </div>

        {searchOpen ? (
          <div className="search-mobile-panel sm:hidden">
            <form onSubmit={handleSearch} className="search-form search-form-mobile">
              <input
                type="search"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search…"
                autoComplete="off"
                className="search-input"
                autoFocus
              />
              <button
                type="button"
                className="search-close"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                aria-label="Close search"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </form>
          </div>
        ) : null}
      </header>

      <div className="admin-main-wrap flex-1">{children}</div>

      <footer className="home2-footer" style={{ backgroundColor: '#000' }}>
        <div style={{ filter: 'brightness(0) invert(1)' }}>
          <BrandLogo href="/" variant="dark" text="Scriband" fontSize={32} fontWeight={700} />
        </div>
        <p className="home2-footer__tagline" style={{ color: '#ffffff' }}>
          {t.footer.tagline}
        </p>
        <p className="home2-footer__copy" style={{ color: '#ffffff' }}>
          {t.footer.copyright}
        </p>
      </footer>
    </div>
  );
}
