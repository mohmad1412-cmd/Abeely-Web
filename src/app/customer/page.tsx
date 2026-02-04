'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/components/Providers';
import { formatCurrency, formatRelativeTime, getStatusColor, getStatusText } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Gift, 
  CheckCircle, 
  Clock,
  ArrowLeft,
  TrendingUp,
  Loader2
} from 'lucide-react';
import type { Database } from '@/types/database';

type Request = Database['public']['Tables']['requests']['Row'];
type Offer = Database['public']['Tables']['offers']['Row'] & {
  requests?: Request;
};

export default function CustomerDashboard() {
  const { user, profile } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [recentOffers, setRecentOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    
    try {
      const [requestsRes, offersRes] = await Promise.all([
        supabase
          .from('requests')
          .select('*')
          .eq('author_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('offers')
          .select('*, requests!inner(*)')
          .eq('requests.author_id', user.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      if (requestsRes.data) setRequests(requestsRes.data);
      if (offersRes.data) setRecentOffers(offersRes.data as Offer[]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      icon: FileText,
      label: 'إجمالي الطلبات',
      value: requests.length,
      color: 'text-primary-400',
    },
    {
      icon: Gift,
      label: 'العروض الجديدة',
      value: recentOffers.length,
      color: 'text-accent-400',
    },
    {
      icon: CheckCircle,
      label: 'المكتملة',
      value: requests.filter(r => r.status === 'completed').length,
      color: 'text-green-400',
    },
    {
      icon: Clock,
      label: 'النشطة',
      value: requests.filter(r => r.status === 'active').length,
      color: 'text-yellow-400',
    },
  ];

  return (
    <DashboardLayout role="customer">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">
            مرحباً، {profile?.display_name || 'عزيزي العميل'}
          </h1>
          <p className="text-foreground/70">
            إليك ملخص نشاطك على أبيلي
          </p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="text-center">
                    <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <div className="text-sm text-foreground/60">{stat.label}</div>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>آخر الطلبات</CardTitle>
                    <Link href="/customer/requests">
                      <Button variant="ghost" size="sm">
                        عرض الكل
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {requests.length === 0 ? (
                      <div className="text-center py-8 text-foreground/50">
                        <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>لا توجد طلبات بعد</p>
                        <p className="text-sm mt-2">أنشئ طلبك الأول عبر بوت تيليجرام</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {requests.slice(0, 3).map((request) => (
                          <Link
                            key={request.id}
                            href={`/customer/requests/${request.id}`}
                            className="block p-4 rounded-xl glass-hover transition-all duration-200"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium truncate">{request.title}</h4>
                                <p className="text-sm text-foreground/60 mt-1">
                                  {request.location_city} • {formatRelativeTime(request.created_at)}
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <Badge className={getStatusColor(request.status)}>
                                  {getStatusText(request.status)}
                                </Badge>
                                {request.offers_count > 0 && (
                                  <span className="text-sm text-accent-400">
                                    {request.offers_count} عرض
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>العروض الجديدة</CardTitle>
                    <Link href="/customer/offers">
                      <Button variant="ghost" size="sm">
                        عرض الكل
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {recentOffers.length === 0 ? (
                      <div className="text-center py-8 text-foreground/50">
                        <Gift className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>لا توجد عروض جديدة</p>
                        <p className="text-sm mt-2">ستظهر العروض هنا عند استلامها</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {recentOffers.slice(0, 3).map((offer) => (
                          <Link
                            key={offer.id}
                            href={`/customer/requests/${offer.request_id}`}
                            className="block p-4 rounded-xl glass-hover transition-all duration-200"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium truncate">{offer.provider_name}</h4>
                                <p className="text-sm text-foreground/60 mt-1 truncate">
                                  {offer.title}
                                </p>
                              </div>
                              <div className="text-left">
                                <div className="font-bold text-accent-400">
                                  {formatCurrency(offer.price)}
                                </div>
                                <div className="text-xs text-foreground/50">
                                  {offer.delivery_time}
                                </div>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
