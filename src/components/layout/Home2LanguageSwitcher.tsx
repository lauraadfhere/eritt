'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';

const LANGUAGES = [
  { code: 'en', name: 'English', label: 'EN' },
  { code: 'ar', name: 'العربية', label: 'AR' },
  { code: 'fr', name: 'Français', label: 'FR' },
];

const LOCALE_PATTERN = /^\/(en|ar|fr)(\/.*)?$/;

export function Home2LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname() ?? '/';

  // Detect current locale from pathname
  const match = pathname.match(LOCALE_PATTERN);
  const currentLocale = match ? match[1] : 'en';
  const currentLang = LANGUAGES.find(l => l.code === currentLocale) ?? LANGUAGES[0];

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (code: string) => {
    setOpen(false);
    // If currently on a locale page, swap the locale segment
    if (match) {
      const rest = match[2] ?? '';
      router.push(`/${code}${rest}`);
    } else {
      // Preserve the current page when adding a locale prefix.
      const currentPath = pathname === '/' ? '' : pathname;
      router.push(`/${code}${currentPath}`);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <style>{`
        .home2-lang-switcher-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: transparent;
          border: none;
          padding: 0.5rem 0.75rem;
          color: white;
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          transition: opacity 0.2s ease;
        }

        .home2-lang-switcher-btn:hover {
          opacity: 0.8;
        }

        .home2-lang-icon {
          width: 18px;
          height: 18px;
          filter: brightness(0) invert(1);
        }

        .home2-lang-dropdown {
          position: absolute;
          top: calc(100% + 0.5rem);
          right: 0;
          background: #fff;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
          min-width: 160px;
          z-index: 100;
          overflow: visible;
        }

        .home2-lang-dropdown::before {
          content: '';
          position: absolute;
          top: -8px;
          right: 12px;
          width: 0;
          height: 0;
          border-left: 8px solid transparent;
          border-right: 8px solid transparent;
          border-bottom: 8px solid #fff;
        }

        .home2-lang-dropdown-inner {
          position: relative;
          background: white;
          z-index: 1;
        }

        .home2-lang-option {
          display: block;
          padding: 0.875rem 1rem;
          border: none;
          background: white;
          color: #333;
          cursor: pointer;
          width: 100%;
          text-align: left;
          font-size: 0.875rem;
          font-weight: 400;
          transition: background-color 0.15s ease;
        }

        .home2-lang-option:first-child {
          border-top: 1px solid #e5e7eb;
        }

        .home2-lang-option:not(:last-child) {
          border-bottom: 1px solid #e5e7eb;
        }

        .home2-lang-option:hover {
          background: #f5f5f5;
        }

        .home2-lang-option-active {
          background: #e8f4f7;
          color: #066d8a;
          font-weight: 600;
        }

        .home2-lang-option-active:hover {
          background: #dce9ed;
        }
      `}</style>

      <button
        onClick={() => setOpen(o => !o)}
        className="home2-lang-switcher-btn"
        aria-label="Switch language"
        aria-expanded={open}
        title="Change language"
      >
        <Image 
          src="/world.png" 
          alt="" 
          width={18} 
          height={18} 
          className="home2-lang-icon" 
          aria-hidden="true"
          priority
        />
        <span>{currentLang.label}</span>
      </button>

      {open && (
        <div className="home2-lang-dropdown">
          <div className="home2-lang-dropdown-inner">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                className={`home2-lang-option${lang.code === currentLocale ? ' home2-lang-option-active' : ''}`}
                onClick={() => handleSelect(lang.code)}
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
