"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { CheckCircle, Clock, Loader2, XCircle } from "lucide-react";
import { motion } from "framer-motion";

function MagicAuthContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState<
        "loading" | "success" | "error" | "expired"
    >("loading");
    const [message, setMessage] = useState("جاري التحقق...");
    const supabase = createClient();

    useEffect(() => {
        const token = searchParams.get("token");

        if (!token) {
            setStatus("error");
            setMessage("رابط غير صالح");
            return;
        }

        verifyToken(token);
    }, [searchParams]);

    const verifyToken = async (token: string) => {
        try {
            const response = await fetch("/api/auth/verify-token", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.code === "TOKEN_EXPIRED") {
                    setStatus("expired");
                    setMessage("انتهت صلاحية الرابط. اطلب رابط جديد من البوت.");
                } else if (data.code === "TOKEN_USED") {
                    setStatus("error");
                    setMessage("تم استخدام هذا الرابط مسبقاً");
                } else {
                    setStatus("error");
                    setMessage(data.error || "حدث خطأ");
                }
                return;
            }

            // Success! Sign in the user
            setStatus("success");
            setMessage("تم تسجيل الدخول بنجاح!");

            // Store session data
            localStorage.setItem(
                "magic_auth",
                JSON.stringify({
                    user_id: data.user_id,
                    phone: data.phone,
                    role: data.role,
                    display_name: data.display_name,
                    expires_at: data.expires_at,
                }),
            );

            // Redirect after a brief success message
            setTimeout(() => {
                router.push(data.redirect);
            }, 1500);
        } catch (error) {
            console.error("Verification error:", error);
            setStatus("error");
            setMessage("حدث خطأ في الاتصال");
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-2xl p-8 max-w-sm w-full text-center"
            >
                {status === "loading" && (
                    <>
                        <Loader2 className="w-16 h-16 mx-auto mb-4 text-primary-500 animate-spin" />
                        <h2 className="text-xl font-bold mb-2">جاري التحقق</h2>
                        <p className="text-foreground/60">{message}</p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 200 }}
                        >
                            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
                        </motion.div>
                        <h2 className="text-xl font-bold mb-2 text-green-500">
                            تم بنجاح!
                        </h2>
                        <p className="text-foreground/60">{message}</p>
                        <p className="text-sm text-foreground/40 mt-2">
                            جاري التحويل...
                        </p>
                    </>
                )}

                {status === "expired" && (
                    <>
                        <Clock className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
                        <h2 className="text-xl font-bold mb-2 text-yellow-500">
                            انتهت الصلاحية
                        </h2>
                        <p className="text-foreground/60">{message}</p>
                        <button
                            onClick={() => window.close()}
                            className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                        >
                            إغلاق
                        </button>
                    </>
                )}

                {status === "error" && (
                    <>
                        <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
                        <h2 className="text-xl font-bold mb-2 text-red-500">
                            خطأ
                        </h2>
                        <p className="text-foreground/60">{message}</p>
                        <button
                            onClick={() => window.close()}
                            className="mt-4 px-4 py-2 bg-white/10 text-foreground rounded-lg hover:bg-white/20 transition-colors"
                        >
                            إغلاق
                        </button>
                    </>
                )}
            </motion.div>
        </div>
    );
}

function LoadingFallback() {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="glass rounded-2xl p-8 max-w-sm w-full text-center">
                <Loader2 className="w-16 h-16 mx-auto mb-4 text-primary-500 animate-spin" />
                <h2 className="text-xl font-bold mb-2">جاري التحميل</h2>
            </div>
        </div>
    );
}

export default function MagicAuthPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <MagicAuthContent />
        </Suspense>
    );
}
