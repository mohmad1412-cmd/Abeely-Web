'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth, useTheme } from '@/components/Providers';
import { motion } from 'framer-motion';
import { 
  User,
  Moon,
  Sun,
  Briefcase,
  Save,
  CheckCircle
} from 'lucide-react';
import type { Database } from '@/types/database';

export default function ProviderSettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      await supabase
        .from('profiles')
        .update({
          display_name: displayName,
        })
        .eq('id', user.id);

      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="provider">
      <div className="space-y-6 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">الإعدادات</h1>
          <p className="text-foreground/70">
            إدارة حسابك التجاري وتفضيلاتك
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                معلومات الحساب التجاري
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="اسم النشاط التجاري"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="أدخل اسم نشاطك التجاري"
              />
              <Input
                label="رقم الهاتف"
                value={phone}
                disabled
                dir="ltr"
                className="text-center"
              />
              <Button 
                onClick={handleSave} 
                isLoading={loading}
                className="w-full sm:w-auto"
              >
                {saved ? (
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
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                المظهر
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">الوضع الداكن</p>
                  <p className="text-sm text-foreground/60">
                    تغيير مظهر التطبيق
                  </p>
                </div>
                <button
                  onClick={toggleTheme}
                  className={`relative w-14 h-8 rounded-full transition-colors ${
                    theme === 'dark' ? 'bg-primary-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform ${
                      theme === 'dark' ? 'right-1' : 'right-7'
                    }`}
                  />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
