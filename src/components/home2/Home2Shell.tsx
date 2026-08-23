'use client';

import { useState } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Link, useRouter } from '@/i18n/routing';
import { AccountControl } from '@/components/auth/AccountControl';
import { SubscribeModal } from '@/components/modals/SubscribeModal';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Project list' },
  { href: '/categories', label: 'Categories' },
  { href: '/contact', label: 'Contact' },
  { href: '/companies', label: 'Companies' },
] as const;

/** Same black admin header layout — public nav labels, white links + search/subscribe. */
export function Home2Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [subscribeOpen, setSubscribeOpen] = useState(false);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <div
      className="admin-shell home2-shell min-h-screen bg-gray-50"
      style={{ fontFamily: 'var(--font-walby), system-ui, sans-serif' }}
    >
      <header className="sticky top-0 z-40 w-full bg-black text-white">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:gap-6 sm:px-6">
          <BrandLogo
            href="/home2"
            variant="dark"
            text="Libertta"
            fontSize={36}
            fontWeight={700}
            priority
          />

          <nav
            className="admin-header-nav hidden min-w-0 flex-1 items-center gap-2 overflow-x-auto md:flex"
            aria-label="Main"
          >
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="home2-nav-link text-sm">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              href="https://x.com/liberttin"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-white transition-opacity hover:opacity-80"
              aria-label="Follow Libertta on X"
              title="X"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" width="16" height="16" fill="currentColor">
                <path d="M12.163 1.5h2.205l-4.818 5.507L15.5 14.5h-4.938l-3.868-5.054L2.3 14.5H.094l5.152-5.891L.5 1.5h5.063l3.495 4.633L12.163 1.5zm-.774 11.668h1.222L4.764 2.76H3.452l7.937 10.408z" />
              </svg>
            </a>

            <div className="header-search home2-header-search">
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
              onClick={() => setSubscribeOpen(true)}
              className="home2-subscribe rounded-full border border-white px-3 py-1 text-[13px] font-medium tracking-wide text-white transition-colors hover:bg-white hover:text-black sm:px-4 sm:py-1.5 sm:text-sm"
            >
              Subscribe
            </button>

            <AccountControl compact />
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

      <footer className="home2-footer">
        <BrandLogo href="/home2" variant="light" text="Libertta" fontSize={32} fontWeight={700} />
        <p className="home2-footer__tagline">
          This blog is built to make learning simple, practical, and useful.
        </p>
        <p className="home2-footer__copy">Copyright. All rights reserved 2026</p>
      </footer>

      <SubscribeModal isOpen={subscribeOpen} onClose={() => setSubscribeOpen(false)} />
    </div>
  );
}
