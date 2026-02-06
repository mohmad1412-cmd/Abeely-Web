"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/Providers";
import {
  formatCurrency,
  formatRelativeTime,
  getStatusColor,
  getStatusText,
} from "@/lib/utils";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  FileText,
  Gift,
  Loader2,
  MapPin,
  Star,
  TrendingUp,
} from "lucide-react";
import type { Database } from "@/types/database";

type Offer = Database["public"]["Tables"]["offers"]["Row"] & {
  requests?: Database["public"]["Tables"]["requests"]["Row"];
};

type Request = Database["public"]["Tables"]["requests"]["Row"];

export default function ProviderDashboard() {
  const { user, profile } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [interestedRequests, setInterestedRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (user) {
      fetchOffers();
      fetchInterestedRequests();
    }
  }, [user]);

  const fetchOffers = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from("offers")
        .select("*, requests(*)")
        .eq("provider_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (data) setOffers(data as Offer[]);
    } catch (error) {
      console.error("Error fetching offers:", error);
    }
  };

  const fetchInterestedRequests = async () => {
    if (!user) return;

    try {
      // Get provider preferences first
      const { data: prefs } = await supabase
        .from("provider_preferences")
        .select("categories")
        .eq("provider_id", user.id)
        .single();

      const categories = prefs?.categories || [];

      // Fetch active requests that match provider's interests
      let query = supabase
        .from("requests")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(20);

      // Filter by categories if provider has interests set
      if (categories.length > 0) {
        query = query.overlaps("categories", categories);
      }

      const { data } = await query;
      if (data) setInterestedRequests(data);
    } catch (error) {
      console.error("Error fetching interested requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      icon: Gift,
      label: "إجمالي العروض",
      value: offers.length,
      color: "text-primary-400",
    },
    {
      icon: CheckCircle,
      label: "المقبولة",
      value: offers.filter((o) => o.status === "accepted").length,
      color: "text-green-400",
    },
    {
      icon: Clock,
      label: "قيد الانتظار",
      value: offers.filter((o) => o.status === "pending").length,
      color: "text-yellow-400",
    },
    {
      icon: TrendingUp,
      label: "نسبة القبول",
      value: offers.length > 0
        ? `${
          Math.round(
            (offers.filter((o) => o.status === "accepted").length /
              offers.length) * 100,
          )
        }%`
        : "0%",
      color: "text-accent-400",
    },
  ];

  return (
    <DashboardLayout role="provider">
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">
            مرحباً، {profile?.display_name || "مزود الخدمة"}
          </h1>
          <p className="text-foreground/70">
            إليك ملخص نشاطك على أبيلي
          </p>
        </motion.div>

        {loading
          ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          )
          : (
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
                      <stat.icon
                        className={`w-8 h-8 mx-auto mb-2 ${stat.color}`}
                      />
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-sm text-foreground/60">
                        {stat.label}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>أحدث الطلبات التي تهمك</CardTitle>
                    <Link href="/provider/requests">
                      <Button variant="ghost" size="sm">
                        تصفح الكل
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {interestedRequests.length === 0
                      ? (
                        <div className="text-center py-8 text-foreground/50">
                          <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>لا توجد طلبات تطابق اهتماماتك</p>
                          <p className="text-sm mt-2">
                            <Link
                              href="/provider/interests"
                              className="text-primary-400 hover:underline"
                            >
                              حدد اهتماماتك
                            </Link>{" "}
                            لتظهر لك الطلبات المناسبة
                          </p>
                        </div>
                      )
                      : (
                        <div className="space-y-4">
                          {interestedRequests.slice(0, 5).map((request) => (
                            <Link
                              key={request.id}
                              href={`/track/${request.id}`}
                              className="block p-4 rounded-xl glass-hover transition-all duration-200"
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-medium truncate">
                                    {request.title}
                                  </h4>
                                  <div className="flex items-center gap-2 text-sm text-foreground/60 mt-1">
                                    {request.location_city && (
                                      <>
                                        <MapPin className="w-3 h-3" />
                                        <span>{request.location_city}</span>
                                        <span>•</span>
                                      </>
                                    )}
                                    <span>
                                      {formatRelativeTime(request.created_at)}
                                    </span>
                                  </div>
                                  {request.categories &&
                                    request.categories.length > 0 && (
                                    <div className="flex gap-1 mt-2 flex-wrap">
                                      {request.categories.slice(0, 2).map((
                                        cat,
                                        idx,
                                      ) => (
                                        <Badge
                                          key={idx}
                                          className="text-xs bg-primary-500/20 text-primary-300 border-primary-500/30"
                                        >
                                          {cat}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                  <Badge
                                    className={getStatusColor(request.status)}
                                  >
                                    {getStatusText(request.status)}
                                  </Badge>
                                  {(request.budget_min || request.budget_max) &&
                                    (
                                      <span className="text-sm text-accent-400">
                                        {request.budget_min &&
                                            request.budget_max
                                          ? `${
                                            formatCurrency(request.budget_min)
                                          } - ${
                                            formatCurrency(request.budget_max)
                                          }`
                                          : request.budget_max
                                          ? `حتى ${
                                            formatCurrency(request.budget_max)
                                          }`
                                          : `من ${
                                            formatCurrency(request.budget_min!)
                                          }`}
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

              <div className="grid md:grid-cols-2 gap-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Link href="/provider/interests">
                    <Card variant="interactive" className="h-full">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                          <FileText className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold">إدارة الاهتمامات</h3>
                          <p className="text-foreground/60 text-sm">
                            حدد الفئات والمدن التي تهمك
                          </p>
                        </div>
                        <ArrowLeft className="w-5 h-5 mr-auto text-foreground/50" />
                      </div>
                    </Card>
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Link href="/provider/stats">
                    <Card variant="interactive" className="h-full">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center">
                          <TrendingUp className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold">الإحصائيات</h3>
                          <p className="text-foreground/60 text-sm">
                            تابع أداءك وتحليلاتك
                          </p>
                        </div>
                        <ArrowLeft className="w-5 h-5 mr-auto text-foreground/50" />
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              </div>
            </>
          )}
      </div>
    </DashboardLayout>
  );
}
