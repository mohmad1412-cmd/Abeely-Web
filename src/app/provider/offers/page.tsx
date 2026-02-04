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
  MapPin,
  Clock,
  Loader2,
  Filter
} from 'lucide-react';
import type { Database } from '@/types/database';

type Offer = Database['public']['Tables']['offers']['Row'] & {
  requests?: Database['public']['Tables']['requests']['Row'];
};

export default function ProviderOffersPage() {
  const { user } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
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
        .select('*, requests(*)')
        .eq('provider_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setOffers(data as Offer[]);
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOffers = filter === 'all' 
    ? offers 
    : offers.filter(o => o.status === filter);

  const filters = [
    { value: 'all', label: 'الكل' },
    { value: 'pending', label: 'قيد الانتظار' },
    { value: 'accepted', label: 'مقبول' },
    { value: 'rejected', label: 'مرفوض' },
    { value: 'completed', label: 'مكتمل' },
  ];

  return (
    <DashboardLayout role="provider">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">عروضي</h1>
          <p className="text-foreground/70">
            جميع العروض التي قدمتها
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-2"
        >
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === f.value
                  ? 'bg-primary-500 text-white'
                  : 'glass hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : filteredOffers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Gift className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
            <h3 className="text-xl font-bold mb-2">لا توجد عروض</h3>
            <p className="text-foreground/60">
              {filter === 'all' 
                ? 'قدم عروضك عبر بوت تيليجرام'
                : 'لا توجد عروض بهذه الحالة'}
            </p>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {filteredOffers.map((offer, index) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card variant="interactive">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold truncate">
                          {offer.requests?.title || 'طلب'}
                        </h3>
                        <Badge className={getStatusColor(offer.status)}>
                          {getStatusText(offer.status)}
                        </Badge>
                      </div>
                      <p className="text-foreground/60 text-sm line-clamp-1 mb-2">
                        {offer.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-foreground/50">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {offer.requests?.location_city}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatRelativeTime(offer.created_at)}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xl font-bold text-accent-400">
                        {formatCurrency(offer.price)}
                      </span>
                      <span className="text-sm text-foreground/50">
                        {offer.delivery_time}
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
