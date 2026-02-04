'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/components/Providers';
import { formatCurrency, formatDate, formatRelativeTime, getStatusColor, getStatusText } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowRight,
  MapPin,
  Calendar,
  DollarSign,
  Tag,
  Gift,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  User,
  Loader2,
  ExternalLink,
  Image as ImageIcon
} from 'lucide-react';
import type { Database } from '@/types/database';

type Request = Database['public']['Tables']['requests']['Row'];
type Offer = Database['public']['Tables']['offers']['Row'];

export default function RequestDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [request, setRequest] = useState<Request | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    if (params.id) {
      fetchRequestAndOffers();
    }
  }, [params.id]);

  const fetchRequestAndOffers = async () => {
    try {
      const [requestRes, offersRes] = await Promise.all([
        supabase
          .from('requests')
          .select('*')
          .eq('id', params.id as string)
          .single(),
        supabase
          .from('offers')
          .select('*')
          .eq('request_id', params.id as string)
          .order('created_at', { ascending: false }),
      ]);

      if (requestRes.data) setRequest(requestRes.data);
      if (offersRes.data) setOffers(offersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    setActionLoading(offerId);
    try {
      await supabase
        .from('offers')
        .update({ status: 'accepted' })
        .eq('id', offerId);

      await supabase
        .from('offers')
        .update({ status: 'rejected' })
        .eq('request_id', params.id as string)
        .neq('id', offerId)
        .eq('status', 'pending');

      await supabase
        .from('requests')
        .update({ status: 'assigned' })
        .eq('id', params.id as string);

      fetchRequestAndOffers();
    } catch (error) {
      console.error('Error accepting offer:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    setActionLoading(offerId);
    try {
      await supabase
        .from('offers')
        .update({ status: 'rejected' })
        .eq('id', offerId);

      fetchRequestAndOffers();
    } catch (error) {
      console.error('Error rejecting offer:', error);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="customer">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        </div>
      </DashboardLayout>
    );
  }

  if (!request) {
    return (
      <DashboardLayout role="customer">
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">الطلب غير موجود</h2>
          <Link href="/customer/requests">
            <Button>العودة للطلبات</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const pendingOffers = offers.filter(o => o.status === 'pending');
  const acceptedOffer = offers.find(o => o.status === 'accepted');

  return (
    <DashboardLayout role="customer">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link 
            href="/customer/requests"
            className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground mb-4 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            العودة للطلبات
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold">{request.title}</h1>
                <Badge className={getStatusColor(request.status)}>
                  {getStatusText(request.status)}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-foreground/60">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {request.location_city}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(request.created_at)}
                </span>
              </div>
            </div>
            <Link href={`/track/${request.id}`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="w-4 h-4" />
                رابط التتبع
              </Button>
            </Link>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <Card>
              <CardHeader>
                <CardTitle>تفاصيل الطلب</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-2 text-foreground/70">الوصف</h4>
                  <p className="text-foreground whitespace-pre-wrap">{request.description}</p>
                </div>

                {request.categories && request.categories.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2 text-foreground/70 flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      التصنيفات
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {request.categories.map((cat, i) => (
                        <Badge key={i} variant="default">{cat}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {(request.budget_min || request.budget_max) && (
                  <div>
                    <h4 className="font-medium mb-2 text-foreground/70 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      الميزانية
                    </h4>
                    <p className="text-accent-400 font-bold text-lg">
                      {request.budget_min && request.budget_max
                        ? `${formatCurrency(request.budget_min)} - ${formatCurrency(request.budget_max)}`
                        : request.budget_min
                        ? `من ${formatCurrency(request.budget_min)}`
                        : `حتى ${formatCurrency(request.budget_max!)}`}
                    </p>
                  </div>
                )}

                {request.images && request.images.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2 text-foreground/70 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" />
                      الصور
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {request.images.map((img, i) => (
                        <a 
                          key={i} 
                          href={img} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="aspect-square rounded-xl overflow-hidden glass hover:opacity-80 transition-opacity"
                        >
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-accent-400" />
                  العروض ({offers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {offers.length === 0 ? (
                  <div className="text-center py-8 text-foreground/50">
                    <Gift className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>لم تستلم أي عروض بعد</p>
                    <p className="text-sm mt-2">ستظهر العروض هنا عند استلامها</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {acceptedOffer && (
                      <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                        <div className="flex items-center gap-2 text-green-400 mb-3">
                          <CheckCircle className="w-5 h-5" />
                          <span className="font-bold">العرض المقبول</span>
                        </div>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-bold">{acceptedOffer.provider_name}</h4>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-accent-400">
                            {formatCurrency(acceptedOffer.price)}
                          </span>
                          <span className="flex items-center gap-1 text-foreground/60">
                            <Clock className="w-4 h-4" />
                            {acceptedOffer.delivery_time}
                          </span>
                        </div>
                      </div>
                    )}

                    {pendingOffers.length > 0 && (
                      <div className="space-y-3">
                        {pendingOffers.map((offer) => (
                          <div
                            key={offer.id}
                            className="p-4 rounded-xl glass border border-white/10"
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-bold truncate">{offer.provider_name}</h4>
                                <p className="text-sm text-foreground/50">
                                  {formatRelativeTime(offer.created_at)}
                                </p>
                              </div>
                            </div>
                            
                            {offer.description && (
                              <p className="text-sm text-foreground/70 mb-3 line-clamp-2">
                                {offer.description}
                              </p>
                            )}

                            <div className="flex items-center justify-between mb-4">
                              <span className="text-xl font-bold text-accent-400">
                                {formatCurrency(offer.price)}
                              </span>
                              <span className="flex items-center gap-1 text-sm text-foreground/60">
                                <Clock className="w-4 h-4" />
                                {offer.delivery_time}
                              </span>
                            </div>

                            {request.status === 'active' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  className="flex-1"
                                  onClick={() => handleAcceptOffer(offer.id)}
                                  isLoading={actionLoading === offer.id}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  قبول
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex-1"
                                  onClick={() => handleRejectOffer(offer.id)}
                                  isLoading={actionLoading === offer.id}
                                >
                                  <XCircle className="w-4 h-4" />
                                  رفض
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {offers.filter(o => o.status === 'rejected').length > 0 && (
                      <div className="pt-4 border-t border-white/10">
                        <p className="text-sm text-foreground/50 mb-2">العروض المرفوضة</p>
                        {offers.filter(o => o.status === 'rejected').map((offer) => (
                          <div
                            key={offer.id}
                            className="p-3 rounded-lg bg-red-500/5 border border-red-500/20 text-foreground/50"
                          >
                            <div className="flex items-center justify-between">
                              <span>{offer.provider_name}</span>
                              <span>{formatCurrency(offer.price)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
