'use client';

import Link from 'next/link';
import { useAuth, useTheme } from '@/components/Providers';
import { Button } from '@/components/ui/Button';
import { 
  Sun, 
  Moon, 
  Bell, 
  LogOut, 
  Menu,
  X,
  User,
  Briefcase
} from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const { user, profile, signOut, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardLink = profile?.role === 'provider' ? '/provider' : '/customer';
  const dashboardText = profile?.role === 'provider' ? 'لوحة المزود' : 'لوحة العميل';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <span className="text-white font-bold text-xl">أ</span>
            </div>
            <span className="text-xl font-bold gradient-text">أبيلي</span>
          </Link>

          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {!loading && (
              <>
                {user ? (
                  <>
                    <Link href="/notifications" className="p-2 rounded-lg hover:bg-white/10 transition-colors relative">
                      <Bell className="w-5 h-5" />
                    </Link>
                    <Link href={dashboardLink}>
                      <Button variant="outline" size="sm">
                        {profile?.role === 'provider' ? <Briefcase className="w-4 h-4" /> : <User className="w-4 h-4" />}
                        {dashboardText}
                      </Button>
                    </Link>
                    <button
                      onClick={() => signOut()}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors text-red-400"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <Link href="/login">
                    <Button size="sm">تسجيل الدخول</Button>
                  </Link>
                )}
              </>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-white/10">
          <div className="px-4 py-4 space-y-3">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-white/10 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              <span>{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
            </button>

            {!loading && (
              <>
                {user ? (
                  <>
                    <Link
                      href="/notifications"
                      className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-white/10 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Bell className="w-5 h-5" />
                      <span>الإشعارات</span>
                    </Link>
                    <Link
                      href={dashboardLink}
                      className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-white/10 transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {profile?.role === 'provider' ? <Briefcase className="w-5 h-5" /> : <User className="w-5 h-5" />}
                      <span>{dashboardText}</span>
                    </Link>
                    <button
                      onClick={() => {
                        signOut();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-white/10 transition-colors text-red-400"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="block w-full"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button className="w-full">تسجيل الدخول</Button>
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
