"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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
    ArrowRight,
    ExternalLink,
    FileText,
    Loader2,
    MapPin,
    Plus,
    Search,
    Send,
    Tag,
    X,
} from "lucide-react";
import type { Database } from "@/types/database";
import { SubmitOfferModal } from "@/components/provider/SubmitOfferModal";

type Request = Database["public"]["Tables"]["requests"]["Row"];

export default function ProviderRequestsPage() {
    const { user, profile } = useAuth();
    const [requests, setRequests] = useState<Request[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
    const [providerCategories, setProviderCategories] = useState<string[]>([]);
    const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(
        null,
    );
    const [showOfferModal, setShowOfferModal] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        if (user) {
            fetchProviderPreferences();
            fetchRequests();
        }
    }, [user]);

    useEffect(() => {
        filterRequests();
    }, [requests, searchTerm, selectedFilters]);

    const fetchProviderPreferences = async () => {
        if (!user) return;

        try {
            const { data: prefs } = await supabase
                .from("provider_preferences")
                .select("categories")
                .eq("provider_id", user.id)
                .single();

            const categories = prefs?.categories || [];
            setProviderCategories(categories);
            // Initially show all provider's categories
            setSelectedFilters(categories);
        } catch (error) {
            console.error("Error fetching preferences:", error);
        }
    };

    const fetchRequests = async () => {
        if (!user) return;

        try {
            // Fetch only active requests
            const { data } = await supabase
                .from("requests")
                .select("*")
                .eq("status", "active")
                .order("created_at", { ascending: false });

            if (data) setRequests(data);
        } catch (error) {
            console.error("Error fetching requests:", error);
        } finally {
            setLoading(false);
        }
    };

    const filterRequests = () => {
        let filtered = [...requests];

        // Filter by selected categories
        if (selectedFilters.length > 0) {
            filtered = filtered.filter((r) =>
                r.categories?.some((cat) => selectedFilters.includes(cat))
            );
        }

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter((r) =>
                r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                r.description?.toLowerCase().includes(
                    searchTerm.toLowerCase(),
                ) ||
                r.location_city?.toLowerCase().includes(
                    searchTerm.toLowerCase(),
                )
            );
        }

        setFilteredRequests(filtered);
    };

    const toggleFilter = (category: string) => {
        setSelectedFilters((prev) =>
            prev.includes(category)
                ? prev.filter((c) => c !== category)
                : [...prev, category]
        );
    };

    const clearFilters = () => {
        setSelectedFilters([]);
    };

    const selectAllFilters = () => {
        setSelectedFilters([...providerCategories]);
    };

    const handleSubmitOfferTelegram = (requestId: string) => {
        const botUsername = "AbeelySaBot";
        window.open(
            `https://t.me/${botUsername}?start=offer_${requestId}`,
            "_blank",
        );
    };

    const handleSubmitOfferWhatsApp = (
        requestId: string,
        requestTitle: string,
    ) => {
        // WhatsApp provider number - will be configured
        const phoneNumber = "966500000000"; // TODO: Replace with actual provider WhatsApp number
        const message = encodeURIComponent(
            `أريد تقديم عرض على الطلب:\n${requestTitle}\n\nرقم الطلب: ${requestId}`,
        );
        window.open(
            `https://wa.me/${phoneNumber}?text=${message}`,
            "_blank",
        );
    };

    return (
        <DashboardLayout role="provider">
            <div className="space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Link
                        href="/provider"
                        className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground mb-4 transition-colors"
                    >
                        <ArrowRight className="w-4 h-4" />
                        رجوع للرئيسية
                    </Link>
                    <h1 className="text-3xl font-bold mb-2">الطلبات المتاحة</h1>
                    <p className="text-foreground/70">
                        تصفح الطلبات النشطة وقدم عروضك
                    </p>
                </motion.div>

                {/* Search */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/50" />
                        <Input
                            type="text"
                            placeholder="ابحث في الطلبات..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pr-10"
                        />
                    </div>
                </motion.div>

                {/* Category Filters */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                >
                    <Card>
                        <CardHeader className="py-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Tag className="w-4 h-4 text-primary-400" />
                                    فلترة حسب التصنيفات
                                </CardTitle>
                                <div className="flex gap-2">
                                    {selectedFilters.length > 0 &&
                                        selectedFilters.length <
                                            providerCategories.length &&
                                        (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={selectAllFilters}
                                            >
                                                تحديد الكل
                                            </Button>
                                        )}
                                    {selectedFilters.length > 0 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={clearFilters}
                                        >
                                            <X className="w-3 h-3" />
                                            مسح
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                            {providerCategories.length === 0
                                ? (
                                    <div className="text-center py-4 text-foreground/60">
                                        <p className="mb-2">
                                            لم تحدد أي تصنيفات بعد
                                        </p>
                                        <Link href="/provider/interests">
                                            <Button size="sm">
                                                <Plus className="w-4 h-4" />
                                                إضافة تصنيفات
                                            </Button>
                                        </Link>
                                    </div>
                                )
                                : (
                                    <div className="flex flex-wrap gap-2">
                                        {providerCategories.map((category) => (
                                            <button
                                                key={category}
                                                onClick={() =>
                                                    toggleFilter(category)}
                                                className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                                                    selectedFilters.includes(
                                                            category,
                                                        )
                                                        ? "bg-primary-500 text-white"
                                                        : "bg-white/10 text-foreground/70 hover:bg-white/20"
                                                }`}
                                            >
                                                {category}
                                            </button>
                                        ))}
                                        <Link href="/provider/interests">
                                            <button className="px-3 py-1.5 rounded-full text-sm bg-white/5 text-primary-400 hover:bg-white/10 transition-all border border-dashed border-primary-400/50 flex items-center gap-1">
                                                <Plus className="w-3 h-3" />
                                                إضافة تصنيف
                                            </button>
                                        </Link>
                                    </div>
                                )}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Results count */}
                <p className="text-sm text-foreground/60">
                    عدد النتائج: {filteredRequests.length} طلب
                </p>

                {/* Requests List */}
                {loading
                    ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                    )
                    : filteredRequests.length === 0
                    ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-20"
                        >
                            <FileText className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
                            <h3 className="text-xl font-bold mb-2">
                                لا توجد طلبات
                            </h3>
                            <p className="text-foreground/60 mb-4">
                                {searchTerm
                                    ? "لم يُعثر على طلبات تطابق بحثك"
                                    : selectedFilters.length === 0
                                    ? "اختر تصنيفاً واحداً على الأقل"
                                    : "لا توجد طلبات نشطة في التصنيفات المحددة"}
                            </p>
                            {providerCategories.length === 0 && (
                                <Link href="/provider/interests">
                                    <Button variant="outline">
                                        <Plus className="w-4 h-4" />
                                        إضافة تصنيفات
                                    </Button>
                                </Link>
                            )}
                        </motion.div>
                    )
                    : (
                        <div className="grid gap-4">
                            {filteredRequests.map((request, index) => (
                                <motion.div
                                    key={request.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Card
                                        variant="interactive"
                                        className="overflow-hidden"
                                    >
                                        <div className="p-5">
                                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                                                {/* Request Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start gap-3 mb-3">
                                                        <Badge
                                                            className={getStatusColor(
                                                                request.status,
                                                            )}
                                                        >
                                                            {getStatusText(
                                                                request.status,
                                                            )}
                                                        </Badge>
                                                        <span className="text-sm text-foreground/50">
                                                            {formatRelativeTime(
                                                                request
                                                                    .created_at,
                                                            )}
                                                        </span>
                                                    </div>

                                                    <h3 className="text-lg font-bold mb-2 line-clamp-2">
                                                        {request.title}
                                                    </h3>

                                                    {request.description && (
                                                        <p className="text-foreground/70 text-sm mb-3 line-clamp-2">
                                                            {request
                                                                .description}
                                                        </p>
                                                    )}

                                                    <div className="flex flex-wrap items-center gap-3 text-sm text-foreground/60">
                                                        {request
                                                            .location_city && (
                                                            <div className="flex items-center gap-1">
                                                                <MapPin className="w-4 h-4" />
                                                                <span>
                                                                    {request
                                                                        .location_city}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {(request.budget_min ||
                                                            request
                                                                .budget_max) &&
                                                            (
                                                                <div className="text-accent-400 font-medium">
                                                                    {request
                                                                            .budget_min &&
                                                                            request
                                                                                .budget_max
                                                                        ? `${
                                                                            formatCurrency(
                                                                                request
                                                                                    .budget_min,
                                                                            )
                                                                        } - ${
                                                                            formatCurrency(
                                                                                request
                                                                                    .budget_max,
                                                                            )
                                                                        }`
                                                                        : request
                                                                                .budget_max
                                                                        ? `حتى ${
                                                                            formatCurrency(
                                                                                request
                                                                                    .budget_max,
                                                                            )
                                                                        }`
                                                                        : `من ${
                                                                            formatCurrency(
                                                                                request
                                                                                    .budget_min!,
                                                                            )
                                                                        }`}
                                                                </div>
                                                            )}

                                                        {request.offers_count >
                                                                0 && (
                                                            <span className="text-foreground/50">
                                                                {request
                                                                    .offers_count}
                                                                {" "}
                                                                عرض
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Categories */}
                                                    {request.categories &&
                                                        request.categories
                                                                .length > 0 &&
                                                        (
                                                            <div className="flex gap-2 mt-3 flex-wrap">
                                                                {request
                                                                    .categories
                                                                    .slice(0, 3)
                                                                    .map((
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
                                                                {request
                                                                            .categories
                                                                            .length >
                                                                        3 && (
                                                                    <Badge className="text-xs">
                                                                        +{request
                                                                            .categories
                                                                            .length -
                                                                            3}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        )}
                                                </div>

                                                {/* Actions */}
                                                <div className="flex flex-col gap-2 lg:w-48">
                                                    <Button
                                                        onClick={() => {
                                                            setSelectedRequest(
                                                                request,
                                                            );
                                                            setShowOfferModal(
                                                                true,
                                                            );
                                                        }}
                                                        className="w-full"
                                                    >
                                                        <FileText className="w-4 h-4" />
                                                        عبر الويب
                                                    </Button>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            onClick={() =>
                                                                handleSubmitOfferWhatsApp(
                                                                    request.id,
                                                                    request
                                                                        .title,
                                                                )}
                                                            size="sm"
                                                            className="flex-1 bg-green-600 hover:bg-green-700 text-xs px-2"
                                                        >
                                                            <svg
                                                                className="w-3 h-3"
                                                                viewBox="0 0 24 24"
                                                                fill="currentColor"
                                                            >
                                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                            </svg>
                                                            واتس
                                                        </Button>
                                                        <Button
                                                            onClick={() =>
                                                                handleSubmitOfferTelegram(
                                                                    request.id,
                                                                )}
                                                            size="sm"
                                                            className="flex-1 bg-blue-500 hover:bg-blue-600 text-xs px-2"
                                                        >
                                                            <Send className="w-3 h-3" />
                                                            تلقرام
                                                        </Button>
                                                    </div>
                                                    <Link
                                                        href={`/provider/requests/${request.id}`}
                                                        className="w-full"
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="w-full"
                                                        >
                                                            <ExternalLink className="w-3 h-3" />
                                                            التفاصيل
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    )}
            </div>

            {/* Submit Offer Modal */}
            {selectedRequest && user && profile && (
                <SubmitOfferModal
                    isOpen={showOfferModal}
                    onClose={() => {
                        setShowOfferModal(false);
                        setSelectedRequest(null);
                    }}
                    requestId={selectedRequest.id}
                    requestTitle={selectedRequest.title}
                    providerId={user.id}
                    providerName={profile.display_name || profile.phone ||
                        "مزود"}
                    onSuccess={() => fetchRequests()}
                />
            )}
        </DashboardLayout>
    );
}
