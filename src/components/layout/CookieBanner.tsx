'use client';

import { useEffect, useState } from 'react';
import { t } from '@/i18n/ui';
import { getLocaleFromPath, localizedPath, type Locale } from '@/i18n/locales';

export function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [locale, setLocale] = useState<Locale>('en');

  useEffect(() => {
    setLocale(getLocaleFromPath(window.location.pathname));
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      setShowBanner(true);
      document.documentElement.classList.add('cookie-banner-open');
    }
    return () => {
      document.documentElement.classList.remove('cookie-banner-open');
    };
  }, []);

  const hideBanner = () => {
    setShowBanner(false);
    document.documentElement.classList.remove('cookie-banner-open');
  };

  const acceptAll = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    hideBanner();
  };

  const acceptEssential = () => {
    localStorage.setItem('cookieConsent', 'essential');
    hideBanner();
  };

  const openSettings = () => {
    window.location.href = localizedPath(locale, '/policies/') + '#cookies';
  };

  if (!showBanner) return null;

  const policiesBase = localizedPath(locale, '/policies/');
  const cookiesHref = `${policiesBase}#cookies`;
  const privacyHref = `${policiesBase}#privacy`;
  const linkClass = 'text-[#6d7c32] underline underline-offset-2 hover:text-[#556227]';

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-banner-title"
    >
      <div className="absolute inset-0 bg-black/45" />
      <div className="relative w-full max-w-[760px] bg-white px-[2.15rem] pb-[1.45rem] pt-8 text-[#222] shadow-[0_12px_40px_rgba(0,0,0,0.22)] [font-family:Arial,Helvetica,sans-serif]">
        <h2 id="cookie-banner-title" className="mb-4 text-[1.2rem] font-bold leading-tight text-[#111]">
          {t(locale, 'cookie.title')}
        </h2>
        <div className="flex flex-col gap-[0.85rem] text-sm leading-[1.55] text-[#2a2a2a]">
          <p>
            {t(locale, 'cookie.p1a')}
            <a href={cookiesHref} className={linkClass}>
              {t(locale, 'cookie.cookies')}
            </a>
            {t(locale, 'cookie.p1b')}
            <a href={privacyHref} className={linkClass}>
              {t(locale, 'cookie.privacy')}
            </a>
            {t(locale, 'cookie.p1c')}
          </p>
          <p>
            {t(locale, 'cookie.p2a')}
            <strong>'{t(locale, 'cookie.accept')}'</strong>
            {t(locale, 'cookie.p2b')}
          </p>
          <p>
            {t(locale, 'cookie.p3a')}
            <strong>'{t(locale, 'cookie.necessary')}'</strong>
            {t(locale, 'cookie.p3b')}
          </p>
          <p>
            {t(locale, 'cookie.p4a')}
            <strong>'{t(locale, 'cookie.settings')}'</strong>
            {t(locale, 'cookie.p4b')}
          </p>
        </div>
        <div className="mb-[1.35rem] mt-[1.15rem] flex flex-col items-start gap-[0.35rem]">
          <a href={cookiesHref} className={`${linkClass} text-sm`}>
            {t(locale, 'cookie.cookies')}
          </a>
          <a href={privacyHref} className={`${linkClass} text-sm`}>
            {t(locale, 'cookie.privacy')}
          </a>
          <a href={policiesBase} className={`${linkClass} text-sm`}>
            {t(locale, 'cookie.legal')}
          </a>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={openSettings}
            className="min-w-[8.4rem] !rounded-none border border-[#d4d4d4] bg-white px-[1.15rem] py-[0.52rem] text-sm text-[#111] hover:bg-[#f7f7f7]"
          >
            {t(locale, 'cookie.settings')}
          </button>
          <div className="flex flex-col gap-[0.7rem] sm:ml-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={acceptEssential}
              className="min-w-[8.4rem] !rounded-none border border-[#d4d4d4] bg-white px-[1.15rem] py-[0.52rem] text-sm text-[#111] hover:bg-[#f7f7f7]"
            >
              {t(locale, 'cookie.necessary')}
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className="min-w-[8.4rem] !rounded-none border border-black bg-black px-[1.15rem] py-[0.52rem] text-sm text-white hover:border-[#222] hover:bg-[#222]"
            >
              {t(locale, 'cookie.accept')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
