'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { SignInModal } from '@/components/auth/SignInModal';
import { Home2Shell } from '@/components/home2/Home2Shell';
import { Home2PostsPage } from '@/components/home2/Home2PostsPage';
import { CookieBanner } from '@/components/layout/CookieBanner';

export function Home2App({ children }: { children?: ReactNode }) {
  return (
    <AuthProvider>
      <Home2Shell>{children ?? <Home2PostsPage />}</Home2Shell>
      <SignInModal side="right" />
      <CookieBanner />
    </AuthProvider>
  );
}

export function Home2Page() {
  return <Home2App />;
}
