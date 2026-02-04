'use client';

import { ReactNode } from 'react';
import { Header } from './Header';
import { Sidebar, MobileNav } from './Sidebar';
import { useAuth } from '@/components/Providers';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
  role: 'customer' | 'provider';
}

export function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const { user, loading, profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Header />
      <Sidebar role={role} />
      <main className="pt-16 lg:pr-64 pb-20 lg:pb-8">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
      <MobileNav role={role} />
    </div>
  );
}
