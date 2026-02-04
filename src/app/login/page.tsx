'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { motion } from 'framer-motion';
import { Phone, ArrowLeft, User, Briefcase } from 'lucide-react';

// رمز التطوير الثابت
const DEV_CODE = '123456';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'role' | 'phone' | 'otp'>('role');
  const [role, setRole] = useState<'customer' | 'provider'>('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devPhone, setDevPhone] = useState('');
  const router = useRouter();
  const supabase = createClient();

  const formatPhoneNumber = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.startsWith('966')) {
      return '+' + digits;
    } else if (digits.startsWith('0')) {
      return '+966' + digits.slice(1);
    } else if (digits.startsWith('5')) {
      return '+966' + digits;
    }
    return '+966' + digits;
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formattedPhone = formatPhoneNumber(phone);
      setDevPhone(formattedPhone);
      // للتطوير: ننتقل مباشرة لخطوة إدخال الرمز
      setStep('otp');
    } catch (err) {
      setError('حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // للتطوير: نتحقق من الرمز الثابت
      if (otp !== DEV_CODE) {
        setError('رمز التحقق غير صحيح. استخدم: ' + DEV_CODE);
        setLoading(false);
        return;
      }

      // تسجيل دخول تجريبي باستخدام بريد وهمي
      const devEmail = `dev_${devPhone.replace(/\+/g, '')}@abeely.dev`;
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: devEmail,
        password: 'dev_password_123',
      });

      if (error) {
        // إذا لم يكن المستخدم موجود، ننشئه
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: devEmail,
          password: 'dev_password_123',
          options: {
            data: {
              phone: devPhone,
            }
          }
        });

        if (signUpError) {
          setError('خطأ في إنشاء الحساب: ' + signUpError.message);
          setLoading(false);
          return;
        }

        if (signUpData.user) {
          // توجيه بناءً على الدور المختار
          router.push(role === 'provider' ? '/provider' : '/customer');
          return;
        }
      }

      if (data?.user) {
        // توجيه بناءً على الدور المختار للتطوير
        router.push(role === 'provider' ? '/provider' : '/customer');
      }
    } catch (err) {
      setError('حدث خطأ أثناء التحقق');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="pt-32 pb-20 px-4">
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link 
              href="/" 
              className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              العودة للرئيسية
            </Link>

            <Card variant="gradient" className="p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  {step === 'role' ? (
                    <User className="w-8 h-8 text-white" />
                  ) : (
                    <Phone className="w-8 h-8 text-white" />
                  )}
                </div>
                <h1 className="text-2xl font-bold mb-2">تسجيل الدخول</h1>
                <p className="text-foreground/70">
                  {step === 'role' 
                    ? 'اختر نوع حسابك للمتابعة'
                    : step === 'phone' 
                    ? 'أدخل رقم هاتفك للمتابعة' 
                    : 'أدخل رمز التحقق (للتطوير: 123456)'}
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {step === 'role' ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => { setRole('customer'); setStep('phone'); }}
                    className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                      role === 'customer' 
                        ? 'border-primary-500 bg-primary-500/10' 
                        : 'border-white/10 hover:border-white/20 bg-white/5'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <h3 className="font-bold text-lg">عميل</h3>
                      <p className="text-sm text-foreground/60">أبحث عن خدمات ومنتجات</p>
                    </div>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => { setRole('provider'); setStep('phone'); }}
                    className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                      role === 'provider' 
                        ? 'border-accent-500 bg-accent-500/10' 
                        : 'border-white/10 hover:border-white/20 bg-white/5'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <h3 className="font-bold text-lg">مزود خدمة</h3>
                      <p className="text-sm text-foreground/60">أقدم خدمات ومنتجات</p>
                    </div>
                  </button>
                </div>
              ) : step === 'phone' ? (
                <form onSubmit={handleSendOTP} className="space-y-6">
                  <div className="mb-4 p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                    <span className="text-foreground/60">الدخول كـ </span>
                    <span className={`font-bold ${role === 'provider' ? 'text-accent-400' : 'text-primary-400'}`}>
                      {role === 'provider' ? 'مزود خدمة' : 'عميل'}
                    </span>
                  </div>
                  <Input
                    label="رقم الهاتف"
                    type="tel"
                    placeholder="05xxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    dir="ltr"
                    className="text-center text-lg tracking-widest"
                    required
                  />
                  <Button type="submit" className="w-full" isLoading={loading}>
                    إرسال رمز التحقق
                  </Button>
                  <button
                    type="button"
                    onClick={() => setStep('role')}
                    className="w-full text-center text-foreground/70 hover:text-foreground transition-colors"
                  >
                    تغيير نوع الحساب
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  <Input
                    label="رمز التحقق"
                    type="text"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    dir="ltr"
                    className="text-center text-2xl tracking-[0.5em]"
                    required
                  />
                  <Button type="submit" className="w-full" isLoading={loading}>
                    تأكيد
                  </Button>
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="w-full text-center text-foreground/70 hover:text-foreground transition-colors"
                  >
                    تغيير رقم الهاتف
                  </button>
                </form>
              )}
            </Card>

            <p className="text-center text-foreground/50 text-sm mt-6">
              بالمتابعة، أنت توافق على شروط الاستخدام وسياسة الخصوصية
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
