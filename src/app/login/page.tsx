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
import { Phone, ArrowLeft, Loader2 } from 'lucide-react';

// رمز التطوير الثابت
const DEV_CODE = '123456';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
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
          // توجيه للعميل كحساب جديد
          router.push('/customer');
          return;
        }
      }

      if (data?.user) {
        // نتحقق من نوع الحساب
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (profile?.role === 'provider') {
          router.push('/provider');
        } else {
          router.push('/customer');
        }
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
                  <Phone className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-2xl font-bold mb-2">تسجيل الدخول</h1>
                <p className="text-foreground/70">
                  {step === 'phone' 
                    ? 'أدخل رقم هاتفك للمتابعة' 
                    : 'أدخل رمز التحقق المرسل إلى هاتفك'}
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {step === 'phone' ? (
                <form onSubmit={handleSendOTP} className="space-y-6">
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
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  <Input
                    label="رمز التحقق"
                    type="text"
                    placeholder="000000"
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
