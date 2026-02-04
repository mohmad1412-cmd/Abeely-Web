'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/components/Providers';
import { formatCurrency, formatRelativeTime, getStatusColor, getStatusText } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Gift,
  User,
  Clock,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import type { Database } from '@/types/database';

type Request = Database['public']['Tables']['requests']['Row'];
type Offer = Database['public']['Tables']['offers']['Row'] & {
  requests?: Request;
};

export default function CustomerOffersPage() {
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
        .select('*, requests!inner(*)')
        .eq('requests.author_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setOffers(data as Offer[]);
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="customer">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">العروض المستلمة</h1>
          <p className="text-foreground/70">
            جميع العروض التي استلمتها على طلباتك
          </p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : offers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Gift className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
            <h3 className="text-xl font-bold mb-2">لا توجد عروض</h3>
            <p className="text-foreground/60">
              ستظهر العروض هنا عند استلامها
            </p>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {offers.map((offer, index) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/customer/requests/${offer.request_id}`}>
                  <Card variant="interactive">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold truncate">{offer.provider_name}</h3>
                          <p className="text-sm text-foreground/60">
                            {offer.requests?.title}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex-1" />
                      
                      <div className="flex flex-col sm:items-end gap-2">
                        <Badge className={getStatusColor(offer.status)}>
                          {getStatusText(offer.status)}
                        </Badge>
                        <span className="text-xl font-bold text-accent-400">
                          {formatCurrency(offer.price)}
                        </span>
                        <span className="flex items-center gap-1 text-sm text-foreground/50">
                          <Clock className="w-4 h-4" />
                          {offer.delivery_time}
                        </span>
                      </div>
                    </div>
                    
                    {offer.description && (
                      <p className="mt-4 text-foreground/70 text-sm line-clamp-2">
                        {offer.description}
                      </p>
                    )}
                    
                    <div className="mt-4 flex items-center justify-between text-sm text-foreground/50">
                      <span>{formatRelativeTime(offer.created_at)}</span>
                      <span className="flex items-center gap-1 text-primary-400">
                        عرض التفاصيل
                        <ArrowLeft className="w-4 h-4" />
                      </span>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
