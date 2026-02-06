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
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
    ArrowRight,
    Calendar,
    Clock,
    DollarSign,
    Eye,
    FileText,
    Loader2,
    MapPin,
    Package,
    Send,
    Tag,
    User,
} from "lucide-react";
import type { Database } from "@/types/database";
import { SubmitOfferModal } from "@/components/provider/SubmitOfferModal";

type Request = Database["public"]["Tables"]["requests"]["Row"];

export default function RequestDetailsPage() {
    const params = useParams();
    const { user, profile } = useAuth();
    const [request, setRequest] = useState<Request | null>(null);
    const [loading, setLoading] = useState(true);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        if (params.id) {
            fetchRequest(params.id as string);
        }
    }, [params.id]);

    const fetchRequest = async (id: string) => {
        try {
            const { data } = await supabase
                .from("requests")
                .select("*")
                .eq("id", id)
                .single();

            if (data) setRequest(data);
        } catch (error) {
            console.error("Error fetching request:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitOfferTelegram = () => {
        if (!request) return;
        const botUsername = "AbeelySaBot";
        window.open(
            `https://t.me/${botUsername}?start=offer_${request.id}`,
            "_blank",
        );
    };

    const handleSubmitOfferWhatsApp = () => {
        if (!request) return;
        const phoneNumber = "966500000000"; // TODO: Replace with actual provider WhatsApp number
        const message = encodeURIComponent(
            `أريد تقديم عرض على الطلب:\n${request.title}\n\nرقم الطلب: ${request.id}`,
        );
        window.open(
            `https://wa.me/${phoneNumber}?text=${message}`,
            "_blank",
        );
    };

    if (loading) {
        return (
            <DashboardLayout role="provider">
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                </div>
            </DashboardLayout>
        );
    }

    if (!request) {
        return (
            <DashboardLayout role="provider">
                <div className="text-center py-20">
                    <FileText className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
                    <h3 className="text-xl font-bold mb-2">الطلب غير موجود</h3>
                    <p className="text-foreground/60 mb-4">
                        لم يتم العثور على هذا الطلب
                    </p>
                    <Link href="/provider/requests">
                        <Button variant="outline">
                            العودة للطلبات
                        </Button>
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="provider">
            <div className="space-y-6 max-w-4xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Link
                        href="/provider/requests"
                        className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground mb-4 transition-colors"
                    >
                        <ArrowRight className="w-4 h-4" />
                        رجوع للطلبات
                    </Link>
                </motion.div>

                {/* Main Content */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card>
                        <CardContent className="p-6">
                            {/* Status & Time */}
                            <div className="flex items-center gap-3 mb-4">
                                <Badge
                                    className={getStatusColor(request.status)}
                                >
                                    {getStatusText(request.status)}
                                </Badge>
                                <span className="text-sm text-foreground/50 flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {formatRelativeTime(request.created_at)}
                                </span>
                            </div>

                            {/* Title */}
                            <h1 className="text-2xl font-bold mb-4">
                                {request.title}
                            </h1>

                            {/* Description */}
                            {request.description && (
                                <div className="mb-6">
                                    <p className="text-foreground/80 whitespace-pre-wrap leading-relaxed">
                                        {request.description}
                                    </p>
                                </div>
                            )}

                            {/* Details Grid */}
                            <div className="grid sm:grid-cols-2 gap-4 mb-6">
                                {/* Location */}
                                {request.location_city && (
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                                        <div className="w-10 h-10 rounded-lg bg-accent-500/20 flex items-center justify-center">
                                            <MapPin className="w-5 h-5 text-accent-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-foreground/60">
                                                الموقع
                                            </p>
                                            <p className="font-medium">
                                                {request.location_city}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Budget */}
                                {(request.budget_min || request.budget_max) && (
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                                            <DollarSign className="w-5 h-5 text-green-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-foreground/60">
                                                الميزانية
                                            </p>
                                            <p className="font-medium text-accent-400">
                                                {request.budget_min &&
                                                        request.budget_max
                                                    ? `${
                                                        formatCurrency(
                                                            request.budget_min,
                                                        )
                                                    } - ${
                                                        formatCurrency(
                                                            request.budget_max,
                                                        )
                                                    }`
                                                    : request.budget_max
                                                    ? `حتى ${
                                                        formatCurrency(
                                                            request.budget_max,
                                                        )
                                                    }`
                                                    : `من ${
                                                        formatCurrency(
                                                            request.budget_min!,
                                                        )
                                                    }`}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Offers Count */}
                                {request.offers_count > 0 && (
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                                        <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
                                            <Package className="w-5 h-5 text-primary-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-foreground/60">
                                                العروض المقدمة
                                            </p>
                                            <p className="font-medium">
                                                {request.offers_count} عرض
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Categories */}
                            {request.categories &&
                                request.categories.length > 0 && (
                                <div className="mb-6">
                                    <p className="text-sm text-foreground/60 mb-2 flex items-center gap-2">
                                        <Tag className="w-4 h-4" />
                                        التصنيفات
                                    </p>
                                    <div className="flex gap-2 flex-wrap">
                                        {request.categories.map((cat, idx) => (
                                            <Badge
                                                key={idx}
                                                className="bg-primary-500/20 text-primary-300 border-primary-500/30"
                                            >
                                                {cat}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Submit Offer Buttons */}
                            {request.status === "active" && (
                                <div className="space-y-3">
                                    <Button
                                        onClick={() => setShowOfferModal(true)}
                                        size="lg"
                                        className="w-full"
                                    >
                                        <FileText className="w-5 h-5" />
                                        تقديم عرض عبر الويب
                                    </Button>
                                    <div className="flex gap-3">
                                        <Button
                                            onClick={handleSubmitOfferWhatsApp}
                                            variant="outline"
                                            className="flex-1 border-green-600 text-green-500 hover:bg-green-600 hover:text-white"
                                        >
                                            <svg
                                                className="w-4 h-4"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                            >
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                            </svg>
                                            واتساب
                                        </Button>
                                        <Button
                                            onClick={handleSubmitOfferTelegram}
                                            variant="outline"
                                            className="flex-1 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                                        >
                                            <Send className="w-4 h-4" />
                                            تيليجرام
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Additional Info */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="bg-primary-500/10 border-primary-500/20">
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                                    <Send className="w-5 h-5 text-primary-400" />
                                </div>
                                <div>
                                    <h4 className="font-bold mb-1">
                                        طرق تقديم العرض
                                    </h4>
                                    <p className="text-sm text-foreground/70">
                                        يمكنك تقديم عرضك مباشرة عبر الويب، أو
                                        عبر واتساب أو تيليجرام. العرض سيظهر
                                        للعميل فوراً بعد الإرسال.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Submit Offer Modal */}
            {user && profile && (
                <SubmitOfferModal
                    isOpen={showOfferModal}
                    onClose={() => setShowOfferModal(false)}
                    requestId={request.id}
                    requestTitle={request.title}
                    providerId={user.id}
                    providerName={profile.display_name || profile.phone ||
                        "مزود"}
                    onSuccess={() => fetchRequest(params.id as string)}
                />
            )}
        </DashboardLayout>
    );
}
