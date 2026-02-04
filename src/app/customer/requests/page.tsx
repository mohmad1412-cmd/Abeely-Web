'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/components/Providers';
import { formatCurrency, formatRelativeTime, getStatusColor, getStatusText } from '@/lib/utils';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Gift,
  MapPin,
  Calendar,
  Filter,
  Loader2,
  ExternalLink
} from 'lucide-react';
import type { Database } from '@/types/database';

type Request = Database['public']['Tables']['requests']['Row'];

export default function CustomerRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const supabase = createClient();

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('requests')
        .select('*')
        .eq('author_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = filter === 'all' 
    ? requests 
    : requests.filter(r => r.status === filter);

  const filters = [
    { value: 'all', label: 'الكل' },
    { value: 'active', label: 'نشط' },
    { value: 'assigned', label: 'تم التعيين' },
    { value: 'completed', label: 'مكتمل' },
    { value: 'cancelled', label: 'ملغي' },
  ];

  return (
    <DashboardLayout role="customer">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">طلباتي</h1>
          <p className="text-foreground/70">
            عرض وإدارة جميع طلباتك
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
        ) : filteredRequests.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <FileText className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
            <h3 className="text-xl font-bold mb-2">لا توجد طلبات</h3>
            <p className="text-foreground/60">
              {filter === 'all' 
                ? 'أنشئ طلبك الأول عبر بوت تيليجرام'
                : 'لا توجد طلبات بهذه الحالة'}
            </p>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {filteredRequests.map((request, index) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card variant="interactive">
                  <Link href={`/customer/requests/${request.id}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold truncate">{request.title}</h3>
                          <Badge className={getStatusColor(request.status)}>
                            {getStatusText(request.status)}
                          </Badge>
                        </div>
                        <p className="text-foreground/60 text-sm line-clamp-2 mb-3">
                          {request.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-foreground/50">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {request.location_city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatRelativeTime(request.created_at)}
                          </span>
                          {request.budget_min && request.budget_max && (
                            <span className="text-accent-400">
                              {formatCurrency(request.budget_min)} - {formatCurrency(request.budget_max)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3">
                        {request.offers_count > 0 && (
                          <div className="flex items-center gap-2 text-accent-400">
                            <Gift className="w-5 h-5" />
                            <span className="font-bold">{request.offers_count}</span>
                            <span className="text-sm">عرض</span>
                          </div>
                        )}
                        <Link
                          href={`/track/${request.id}`}
                          target="_blank"
                          className="flex items-center gap-1 text-sm text-foreground/50 hover:text-foreground"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink className="w-4 h-4" />
                          رابط التتبع
                        </Link>
                      </div>
                    </div>
                  </Link>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
