'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useTheme } from '@/components/Providers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createClient } from '@/lib/supabase';
import { 
  Sun, 
  Moon, 
  Bell, 
  LogOut, 
  Menu,
  X,
  User,
  Briefcase,
  Phone,
  MapPin,
  Save,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { useState, useEffect } from 'react';

export function Header() {
  const { user, profile, signOut, loading, refreshProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [phones, setPhones] = useState<string[]>(['']);
  const [defaultAddress, setDefaultAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setDefaultAddress((profile as any).default_address || '');
      if (profile.phone) {
        setPhones([profile.phone]);
      }
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          default_address: defaultAddress,
        } as any)
        .eq('id', user.id);

      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchRole = async () => {
    if (!user) return;
    
    const newRole = profile?.role === 'provider' ? 'user' : 'provider';
    
    try {
      await supabase
        .from('profiles')
        .update({ role: newRole } as any)
        .eq('id', user.id);
      
      await refreshProfile();
      router.push(newRole === 'provider' ? '/provider' : '/customer');
      setMobileMenuOpen(false);
    } catch (error) {
      console.error('Error switching role:', error);
    }
  };

  const addPhone = () => {
    if (phones.length < 3) {
      setPhones([...phones, '']);
    }
  };

  const updatePhone = (index: number, value: string) => {
    const newPhones = [...phones];
    newPhones[index] = value;
    setPhones(newPhones);
  };

  const removePhone = (index: number) => {
    if (phones.length > 1) {
      setPhones(phones.filter((_, i) => i !== index));
    }
  };

  const dashboardLink = profile?.role === 'provider' ? '/provider' : '/customer';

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
                        {profile?.role === 'provider' ? 'لوحة المزود' : 'لوحة العميل'}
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

          <div className="md:hidden flex items-center gap-2">
            {user && (
              <Link href="/notifications" className="p-2 rounded-lg hover:bg-white/10 transition-colors relative">
                <Bell className="w-5 h-5" />
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-white/10 max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-4 space-y-4">
            {!loading && user && (
              <>
                <div className="space-y-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <User className="w-5 h-5 text-primary-400" />
                    حسابي
                  </h3>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm text-foreground/60 mb-1">الاسم</label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="أدخل اسمك"
                        className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-foreground/60 mb-1 flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        أرقام الجوال
                      </label>
                      {phones.map((phone, index) => (
                        <div key={index} className="flex gap-2 mb-2">
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => updatePhone(index, e.target.value)}
                            placeholder="05xxxxxxxx"
                            dir="ltr"
                            className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none transition-colors text-center"
                          />
                          {phones.length > 1 && (
                            <button
                              onClick={() => removePhone(index)}
                              className="px-3 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      {phones.length < 3 && (
                        <button
                          onClick={addPhone}
                          className="text-sm text-primary-400 hover:text-primary-300 transition-colors"
                        >
                          + إضافة رقم آخر
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm text-foreground/60 mb-1 flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        العنوان الافتراضي
                      </label>
                      <textarea
                        value={defaultAddress}
                        onChange={(e) => setDefaultAddress(e.target.value)}
                        placeholder="أدخل عنوانك الافتراضي"
                        rows={2}
                        className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-primary-500 focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-medium transition-all hover:opacity-90 disabled:opacity-50"
                    >
                      {saving ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : saved ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          تم الحفظ
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          حفظ التغييرات
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <button
                    onClick={handleSwitchRole}
                    className="flex items-center gap-3 w-full p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <RefreshCw className="w-5 h-5 text-accent-400" />
                    <div className="text-right">
                      <span className="block font-medium">تبديل الوضع</span>
                      <span className="text-sm text-foreground/60">
                        الانتقال إلى {profile?.role === 'provider' ? 'وضع العميل' : 'وضع المزود'}
                      </span>
                    </div>
                  </button>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2">
                  <button
                    onClick={toggleTheme}
                    className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    <span>{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
                  </button>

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
                </div>
              </>
            )}

            {!loading && !user && (
              <Link
                href="/login"
                className="block w-full"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button className="w-full">تسجيل الدخول</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
