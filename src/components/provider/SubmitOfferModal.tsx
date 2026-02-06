"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AnimatePresence, motion } from "framer-motion";
import {
    CheckCircle,
    Clock,
    DollarSign,
    FileText,
    Loader2,
    Send,
    X,
} from "lucide-react";

interface SubmitOfferModalProps {
    isOpen: boolean;
    onClose: () => void;
    requestId: string;
    requestTitle: string;
    providerId: string;
    providerName: string;
    onSuccess?: () => void;
}

export function SubmitOfferModal({
    isOpen,
    onClose,
    requestId,
    requestTitle,
    providerId,
    providerName,
    onSuccess,
}: SubmitOfferModalProps) {
    const [price, setPrice] = useState("");
    const [deliveryTime, setDeliveryTime] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const supabase = createClient();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!price || parseFloat(price) <= 0) {
            setError("الرجاء إدخال سعر صحيح");
            return;
        }

        setLoading(true);
        setError("");

        try {
            // Create the offer
            const { error: insertError } = await supabase
                .from("offers")
                .insert({
                    request_id: requestId,
                    provider_id: providerId,
                    provider_name: providerName,
                    title: `عرض من ${providerName}`,
                    description: description || undefined,
                    price: parseFloat(price),
                    delivery_time: deliveryTime || "حسب الاتفاق",
                    status: "pending",
                });

            if (insertError) throw insertError;

            // Update offers count on request
            await supabase.rpc("increment_offers_count", { req_id: requestId });

            setSuccess(true);

            // Wait a bit then close
            setTimeout(() => {
                onSuccess?.();
                onClose();
                // Reset form
                setPrice("");
                setDeliveryTime("");
                setDescription("");
                setSuccess(false);
            }, 2000);
        } catch (err: any) {
            console.error("Error submitting offer:", err);
            setError("حدث خطأ أثناء تقديم العرض. الرجاء المحاولة مرة أخرى.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            onClose();
            setError("");
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    >
                        <div className="w-full max-w-md glass rounded-2xl overflow-hidden">
                            {/* Header */}
                            <div className="flex items-center justify-between p-4 border-b border-white/10">
                                <h3 className="text-lg font-bold">تقديم عرض</h3>
                                <button
                                    onClick={handleClose}
                                    disabled={loading}
                                    className="p-1 rounded-lg hover:bg-white/10 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                {success
                                    ? (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="text-center py-8"
                                        >
                                            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
                                            <h4 className="text-xl font-bold mb-2">
                                                تم تقديم العرض بنجاح!
                                            </h4>
                                            <p className="text-foreground/60">
                                                سيتم إشعار العميل بعرضك
                                            </p>
                                        </motion.div>
                                    )
                                    : (
                                        <form
                                            onSubmit={handleSubmit}
                                            className="space-y-4"
                                        >
                                            {/* Request Title */}
                                            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                                <p className="text-sm text-foreground/60 mb-1">
                                                    الطلب:
                                                </p>
                                                <p className="font-medium line-clamp-2">
                                                    {requestTitle}
                                                </p>
                                            </div>

                                            {/* Price */}
                                            <div>
                                                <label className="block text-sm text-foreground/70 mb-2">
                                                    <DollarSign className="w-4 h-4 inline-block ml-1" />
                                                    السعر (ريال) *
                                                </label>
                                                <Input
                                                    type="number"
                                                    placeholder="مثال: 500"
                                                    value={price}
                                                    onChange={(e) =>
                                                        setPrice(
                                                            e.target.value,
                                                        )}
                                                    min="1"
                                                    required
                                                    className="text-lg"
                                                />
                                            </div>

                                            {/* Delivery Time */}
                                            <div>
                                                <label className="block text-sm text-foreground/70 mb-2">
                                                    <Clock className="w-4 h-4 inline-block ml-1" />
                                                    مدة التنفيذ (اختياري)
                                                </label>
                                                <Input
                                                    type="text"
                                                    placeholder="مثال: 3 أيام"
                                                    value={deliveryTime}
                                                    onChange={(e) =>
                                                        setDeliveryTime(
                                                            e.target.value,
                                                        )}
                                                />
                                            </div>

                                            {/* Description */}
                                            <div>
                                                <label className="block text-sm text-foreground/70 mb-2">
                                                    <FileText className="w-4 h-4 inline-block ml-1" />
                                                    تفاصيل إضافية (اختياري)
                                                </label>
                                                <textarea
                                                    placeholder="أي تفاصيل تريد إضافتها للعرض..."
                                                    value={description}
                                                    onChange={(e) =>
                                                        setDescription(
                                                            e.target.value,
                                                        )}
                                                    rows={3}
                                                    className="w-full px-4 py-3 rounded-xl glass text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none"
                                                />
                                            </div>

                                            {/* Error Message */}
                                            {error && (
                                                <motion.p
                                                    initial={{
                                                        opacity: 0,
                                                        y: -10,
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0,
                                                    }}
                                                    className="text-red-400 text-sm text-center"
                                                >
                                                    {error}
                                                </motion.p>
                                            )}

                                            {/* Submit Button */}
                                            <Button
                                                type="submit"
                                                disabled={loading}
                                                className="w-full"
                                                size="lg"
                                            >
                                                {loading
                                                    ? (
                                                        <>
                                                            <Loader2 className="w-5 h-5 animate-spin" />
                                                            جاري الإرسال...
                                                        </>
                                                    )
                                                    : (
                                                        <>
                                                            <Send className="w-5 h-5" />
                                                            إرسال العرض
                                                        </>
                                                    )}
                                            </Button>
                                        </form>
                                    )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
