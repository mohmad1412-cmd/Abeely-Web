'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate, formatRelativeTime, getStatusColor, getStatusText } from '@/lib/utils';
import { motion } from 'framer-motion';
import { 
  MapPin,
  Calendar,
  DollarSign,
  Gift,
  User,
  Clock,
  CheckCircle,
  Circle,
  Loader2,
  FileText
} from 'lucide-react';
import type { Database } from '@/types/database';

type Request = Database['public']['Tables']['requests']['Row'];
type Offer = Database['public']['Tables']['offers']['Row'];

const statusTimeline = [
  { status: 'active', label: 'تم الإنشاء', icon: FileText },
  { status: 'offers', label: 'استلام العروض', icon: Gift },
  { status: 'assigned', label: 'تم القبول', icon: CheckCircle },
  { status: 'completed', label: 'مكتمل', icon: CheckCircle },
];

export default function TrackRequestPage() {
  const params = useParams();
  const [request, setRequest] = useState<Request | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (params.id) {
      fetchData();
      subscribeToUpdates();
    }
  }, [params.id]);

  const fetchData = async () => {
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

  const subscribeToUpdates = () => {
    const requestChannel = supabase
      .channel('request-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'requests',
          filter: `id=eq.${params.id}`,
        },
        (payload) => {
          if (payload.new) {
            setRequest(payload.new as Request);
          }
        }
      )
      .subscribe();

    const offersChannel = supabase
      .channel('offers-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'offers',
          filter: `request_id=eq.${params.id}`,
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(requestChannel);
      supabase.removeChannel(offersChannel);
    };
  };

  const getCurrentStep = () => {
    if (!request) return 0;
    if (request.status === 'completed') return 4;
    if (request.status === 'assigned') return 3;
    if (offers.length > 0) return 2;
    return 1;
  };

  const currentStep = getCurrentStep();

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-32 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-32 text-center">
          <h2 className="text-2xl font-bold mb-4">الطلب غير موجود</h2>
          <p className="text-foreground/60">تأكد من صحة الرابط</p>
        </div>
      </div>
    );
  }

  const acceptedOffer = offers.find(o => o.status === 'accepted');

  return (
    <div className="min-h-screen pb-20">
      <Header />
      
      <div className="pt-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <Badge className={`${getStatusColor(request.status)} text-lg px-4 py-2 mb-4`}>
              {getStatusText(request.status)}
            </Badge>
            <h1 className="text-3xl font-bold mb-2">{request.title}</h1>
            <div className="flex flex-wrap items-center justify-center gap-4 text-foreground/60">
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {request.location_city}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {formatDate(request.created_at)}
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>حالة الطلب</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between relative">
                  <div className="absolute top-5 right-8 left-8 h-0.5 bg-white/10" />
                  <div 
                    className="absolute top-5 right-8 h-0.5 bg-gradient-to-l from-primary-500 to-accent-500 transition-all duration-500"
                    style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                  />
                  
                  {statusTimeline.map((step, index) => {
                    const isCompleted = index + 1 < currentStep;
                    const isCurrent = index + 1 === currentStep;
                    const Icon = step.icon;
                    
                    return (
                      <div key={step.status} className="relative flex flex-col items-center z-10">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isCompleted || isCurrent
                              ? 'bg-gradient-to-br from-primary-500 to-accent-500 text-white'
                              : 'glass text-foreground/50'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <Icon className="w-5 h-5" />
                          )}
                        </div>
                        <span className={`mt-2 text-sm ${
                          isCompleted || isCurrent ? 'text-foreground' : 'text-foreground/50'
                        }`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>تفاصيل الطلب</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-foreground/80">{request.description}</p>
                  
                  {(request.budget_min || request.budget_max) && (
                    <div className="flex items-center gap-2 text-accent-400">
                      <DollarSign className="w-5 h-5" />
                      <span className="font-bold">
                        {request.budget_min && request.budget_max
                          ? `${formatCurrency(request.budget_min)} - ${formatCurrency(request.budget_max)}`
                          : request.budget_min
                          ? `من ${formatCurrency(request.budget_min)}`
                          : `حتى ${formatCurrency(request.budget_max!)}`}
                      </span>
                    </div>
                  )}

                  {request.categories && request.categories.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {request.categories.map((cat, i) => (
                        <Badge key={i} variant="default">{cat}</Badge>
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
                      <p>في انتظار العروض...</p>
                    </div>
                  ) : acceptedOffer ? (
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
                  ) : (
                    <div className="space-y-3">
                      {offers.filter(o => o.status === 'pending').slice(0, 5).map((offer) => (
                        <div
                          key={offer.id}
                          className="p-4 rounded-xl glass border border-white/10"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-bold">{offer.provider_name}</h4>
                            </div>
                            <span className="font-bold text-accent-400">
                              {formatCurrency(offer.price)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-foreground/50">
                            <Clock className="w-4 h-4" />
                            {offer.delivery_time}
                          </div>
                        </div>
                      ))}
                      {offers.filter(o => o.status === 'pending').length > 5 && (
                        <p className="text-center text-foreground/50">
                          +{offers.filter(o => o.status === 'pending').length - 5} عروض أخرى
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
