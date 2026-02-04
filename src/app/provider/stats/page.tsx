'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { useAuth } from '@/components/Providers';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';
import { 
  Gift,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  DollarSign,
  Loader2,
  BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type { Database } from '@/types/database';

type Offer = Database['public']['Tables']['offers']['Row'];

export default function ProviderStatsPage() {
  const { user } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (user) {
      fetchOffers();
    }
  }, [user]);

  const fetchOffers = async () => {
    if (!user) return;
    
    try {
      const { data } = await supabase
        .from('offers')
        .select('*')
        .eq('provider_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setOffers(data);
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalOffers = offers.length;
  const acceptedOffers = offers.filter(o => o.status === 'accepted').length;
  const rejectedOffers = offers.filter(o => o.status === 'rejected').length;
  const pendingOffers = offers.filter(o => o.status === 'pending').length;
  const completedOffers = offers.filter(o => o.status === 'completed').length;
  
  const acceptanceRate = totalOffers > 0 
    ? Math.round((acceptedOffers / totalOffers) * 100) 
    : 0;
    
  const totalRevenue = offers
    .filter(o => o.status === 'accepted' || o.status === 'completed')
    .reduce((sum, o) => sum + o.price, 0);

  const avgPrice = totalOffers > 0
    ? offers.reduce((sum, o) => sum + o.price, 0) / totalOffers
    : 0;

  const stats = [
    { icon: Gift, label: 'إجمالي العروض', value: totalOffers, color: 'text-primary-400' },
    { icon: CheckCircle, label: 'المقبولة', value: acceptedOffers, color: 'text-green-400' },
    { icon: XCircle, label: 'المرفوضة', value: rejectedOffers, color: 'text-red-400' },
    { icon: Clock, label: 'قيد الانتظار', value: pendingOffers, color: 'text-yellow-400' },
    { icon: TrendingUp, label: 'نسبة القبول', value: `${acceptanceRate}%`, color: 'text-accent-400' },
    { icon: DollarSign, label: 'إجمالي الإيرادات', value: formatCurrency(totalRevenue), color: 'text-green-400' },
  ];

  const pieData = [
    { name: 'مقبولة', value: acceptedOffers, color: '#22c55e' },
    { name: 'مرفوضة', value: rejectedOffers, color: '#ef4444' },
    { name: 'قيد الانتظار', value: pendingOffers, color: '#eab308' },
    { name: 'مكتملة', value: completedOffers, color: '#8b5cf6' },
  ].filter(d => d.value > 0);

  const monthlyData = offers.reduce((acc, offer) => {
    const month = new Date(offer.created_at).toLocaleDateString('ar-SA', { month: 'short' });
    const existing = acc.find(d => d.month === month);
    if (existing) {
      existing.count++;
      existing.revenue += offer.price;
    } else {
      acc.push({ month, count: 1, revenue: offer.price });
    }
    return acc;
  }, [] as { month: string; count: number; revenue: number }[]).slice(-6);

  if (loading) {
    return (
      <DashboardLayout role="provider">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="provider">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">الإحصائيات</h1>
          <p className="text-foreground/70">
            تحليل أدائك وعروضك
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="text-center">
                <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-foreground/60">{stat.label}</div>
              </Card>
            </motion.div>
          ))}
        </div>

        {totalOffers > 0 && (
          <div className="grid lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>توزيع حالات العروض</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            background: 'rgba(0,0,0,0.8)', 
                            border: 'none', 
                            borderRadius: '8px',
                            direction: 'rtl'
                          }} 
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 mt-4">
                    {pieData.map((entry) => (
                      <div key={entry.name} className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ background: entry.color }} 
                        />
                        <span className="text-sm text-foreground/70">
                          {entry.name} ({entry.value})
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>العروض الشهرية</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
                        <YAxis stroke="rgba(255,255,255,0.5)" />
                        <Tooltip 
                          contentStyle={{ 
                            background: 'rgba(0,0,0,0.8)', 
                            border: 'none', 
                            borderRadius: '8px',
                            direction: 'rtl'
                          }} 
                        />
                        <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {totalOffers === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <BarChart3 className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
            <h3 className="text-xl font-bold mb-2">لا توجد بيانات</h3>
            <p className="text-foreground/60">
              ستظهر الإحصائيات عند تقديم عروضك
            </p>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
