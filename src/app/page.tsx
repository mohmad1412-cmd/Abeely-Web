'use client';

import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Gift, 
  CheckCircle, 
  Users, 
  Shield, 
  Zap,
  ArrowLeft,
  Star
} from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'أنشئ طلبك',
    description: 'صِف ما تحتاجه بالتفصيل عبر تيليجرام',
  },
  {
    icon: Gift,
    title: 'استلم العروض',
    description: 'المزودون يتنافسون لتقديم أفضل العروض لك',
  },
  {
    icon: CheckCircle,
    title: 'اختر الأفضل',
    description: 'قارن العروض واختر ما يناسبك',
  },
];

const stats = [
  { value: '10,000+', label: 'طلب مكتمل' },
  { value: '500+', label: 'مزود موثوق' },
  { value: '95%', label: 'رضا العملاء' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Header />
      
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-900/20 via-transparent to-transparent" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl animate-pulse-slow" />
        
        <div className="max-w-6xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6">
              <span className="gradient-text">أبيلي</span>
              <br />
              <span className="text-foreground/90">منصة الطلبات الذكية</span>
            </h1>
            <p className="text-xl sm:text-2xl text-foreground/70 mb-8 max-w-2xl mx-auto">
              أبيلي ما يعرض منتجاتك، أبيلي يستقبل طلباتك فقط
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto">
                  ابدأ الآن
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  كيف يعمل؟
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-20 grid grid-cols-3 gap-8 max-w-xl mx-auto"
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold gradient-text">{stat.value}</div>
                <div className="text-foreground/60 text-sm sm:text-base">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">كيف يعمل أبيلي؟</h2>
            <p className="text-foreground/70 text-lg max-w-2xl mx-auto">
              ثلاث خطوات بسيطة للحصول على ما تريد
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card variant="interactive" className="h-full text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-foreground/70">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/10 to-accent-900/10" />
        <div className="max-w-6xl mx-auto relative">
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-primary-400" />
                <h3 className="text-xl font-bold mb-2">مزودون موثوقون</h3>
                <p className="text-foreground/70">جميع المزودين موثقون ومراجعون</p>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Card className="text-center">
                <Shield className="w-12 h-12 mx-auto mb-4 text-accent-400" />
                <h3 className="text-xl font-bold mb-2">معاملات آمنة</h3>
                <p className="text-foreground/70">حماية كاملة لبياناتك ومعاملاتك</p>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Card className="text-center">
                <Zap className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
                <h3 className="text-xl font-bold mb-2">سرعة في التنفيذ</h3>
                <p className="text-foreground/70">استجابة سريعة من المزودين</p>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">جاهز للبدء؟</h2>
            <p className="text-foreground/70 text-lg mb-8">
              انضم إلى آلاف المستخدمين الذين يثقون بأبيلي
            </p>
            <Link href="/login">
              <Button size="lg">
                سجل الآن مجاناً
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="py-8 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <span className="text-white font-bold">أ</span>
            </div>
            <span className="font-bold gradient-text">أبيلي</span>
          </div>
          <p className="text-foreground/50 text-sm">
            جميع الحقوق محفوظة © 2024 أبيلي
          </p>
        </div>
      </footer>
    </div>
  );
}
