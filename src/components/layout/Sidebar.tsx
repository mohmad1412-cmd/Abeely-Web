'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Home, 
  FileText, 
  Gift, 
  Settings, 
  BarChart3,
  Heart,
  Bell
} from 'lucide-react';

interface SidebarProps {
  role: 'customer' | 'provider';
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const customerLinks = [
    { href: '/customer', label: 'الرئيسية', icon: Home },
    { href: '/customer/requests', label: 'طلباتي', icon: FileText },
    { href: '/customer/offers', label: 'العروض المستلمة', icon: Gift },
    { href: '/customer/settings', label: 'الإعدادات', icon: Settings },
  ];

  const providerLinks = [
    { href: '/provider', label: 'الرئيسية', icon: Home },
    { href: '/provider/offers', label: 'عروضي', icon: Gift },
    { href: '/provider/interests', label: 'اهتماماتي', icon: Heart },
    { href: '/provider/stats', label: 'الإحصائيات', icon: BarChart3 },
    { href: '/provider/settings', label: 'الإعدادات', icon: Settings },
  ];

  const links = role === 'provider' ? providerLinks : customerLinks;

  return (
    <aside className="fixed right-0 top-16 h-[calc(100vh-4rem)] w-64 glass border-l border-white/10 overflow-y-auto scrollbar-thin hidden lg:block">
      <nav className="p-4 space-y-2">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-primary-600/30 to-accent-600/30 text-primary-400 border border-primary-500/30'
                  : 'hover:bg-white/10 text-foreground/70 hover:text-foreground'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function MobileNav({ role }: SidebarProps) {
  const pathname = usePathname();

  const customerLinks = [
    { href: '/customer', label: 'الرئيسية', icon: Home },
    { href: '/customer/requests', label: 'طلباتي', icon: FileText },
    { href: '/customer/offers', label: 'العروض', icon: Gift },
    { href: '/customer/settings', label: 'الإعدادات', icon: Settings },
  ];

  const providerLinks = [
    { href: '/provider', label: 'الرئيسية', icon: Home },
    { href: '/provider/offers', label: 'عروضي', icon: Gift },
    { href: '/provider/interests', label: 'اهتماماتي', icon: Heart },
    { href: '/provider/stats', label: 'الإحصائيات', icon: BarChart3 },
  ];

  const links = role === 'provider' ? providerLinks : customerLinks;

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 lg:hidden z-50">
      <div className="flex items-center justify-around py-2">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200',
                isActive
                  ? 'text-primary-400'
                  : 'text-foreground/50 hover:text-foreground'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
