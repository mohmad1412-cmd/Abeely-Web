"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle,
  MessageCircle,
  Phone,
  User,
} from "lucide-react";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"role" | "phone" | "otp">("role");
  const [role, setRole] = useState<"customer" | "provider">("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [sentTo, setSentTo] = useState<string[]>([]);
  const router = useRouter();

  const formatPhoneNumber = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.startsWith("966")) {
      return "+" + digits;
    } else if (digits.startsWith("0")) {
      return "+966" + digits.slice(1);
    } else if (digits.startsWith("5")) {
      return "+966" + digits;
    }
    return "+966" + digits;
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const formattedPhone = formatPhoneNumber(phone);

      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formattedPhone, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.needsRegistration) {
          setError("لم نجد حسابك. سجّل أولاً عبر البوت:");
        } else {
          setError(data.error || "حدث خطأ في إرسال الرمز");
        }
        return;
      }

      setSentTo(data.sentTo || []);
      setSuccessMessage(data.message);
      setStep("otp");
    } catch (err) {
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formattedPhone = formatPhoneNumber(phone);

      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formattedPhone, code: otp, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "رمز التحقق غير صحيح");
        return;
      }

      // Redirect to appropriate dashboard
      router.push(
        data.redirectTo || (role === "provider" ? "/provider" : "/customer"),
      );
    } catch (err) {
      setError("حدث خطأ أثناء التحقق");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setOtp("");
    setError("");
    setLoading(true);

    try {
      const formattedPhone = formatPhoneNumber(phone);

      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formattedPhone, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "حدث خطأ في إعادة إرسال الرمز");
        return;
      }

      setSentTo(data.sentTo || []);
      setSuccessMessage("تم إعادة إرسال رمز التحقق");
    } catch (err) {
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="pt-32 pb-20 px-4">
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              العودة للرئيسية
            </Link>

            <Card variant="gradient" className="p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  {step === "role"
                    ? <User className="w-8 h-8 text-white" />
                    : step === "otp"
                    ? <MessageCircle className="w-8 h-8 text-white" />
                    : <Phone className="w-8 h-8 text-white" />}
                </div>
                <h1 className="text-2xl font-bold mb-2">تسجيل الدخول</h1>
                <p className="text-foreground/70">
                  {step === "role"
                    ? "اختر نوع حسابك للمتابعة"
                    : step === "phone"
                    ? "أدخل رقم هاتفك للمتابعة"
                    : "أدخل رمز التحقق المُرسل"}
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                  {error}
                  {error.includes("سجّل أولاً") && (
                    <div className="mt-3 space-y-2">
                      <a
                        href="https://t.me/AbeelySaudi_bot"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors"
                      >
                        📱 بوت تلقرام
                      </a>
                      <a
                        href="https://wa.me/966500000000?text=مرحبا"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"
                      >
                        💬 بوت واتساب
                      </a>
                    </div>
                  )}
                </div>
              )}

              {successMessage && step === "otp" && (
                <div className="mb-6 p-4 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 text-sm flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <p>{successMessage}</p>
                    {sentTo.length > 0 && (
                      <p className="text-xs mt-1 text-green-400/70">
                        تم الإرسال إلى: {sentTo.join(" و ")}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {step === "role"
                ? (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => {
                        setRole("customer");
                        setStep("phone");
                      }}
                      className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                        role === "customer"
                          ? "border-primary-500 bg-primary-500/10"
                          : "border-white/10 hover:border-white/20 bg-white/5"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-right">
                        <h3 className="font-bold text-lg">عميل</h3>
                        <p className="text-sm text-foreground/60">
                          أبحث عن خدمات ومنتجات
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRole("provider");
                        setStep("phone");
                      }}
                      className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                        role === "provider"
                          ? "border-accent-500 bg-accent-500/10"
                          : "border-white/10 hover:border-white/20 bg-white/5"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-right">
                        <h3 className="font-bold text-lg">مزود خدمة</h3>
                        <p className="text-sm text-foreground/60">
                          أقدم خدمات ومنتجات
                        </p>
                      </div>
                    </button>
                  </div>
                )
                : step === "phone"
                ? (
                  <form onSubmit={handleSendOTP} className="space-y-6">
                    <div className="mb-4 p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                      <span className="text-foreground/60">الدخول كـ</span>
                      <span
                        className={`font-bold ${
                          role === "provider"
                            ? "text-accent-400"
                            : "text-primary-400"
                        }`}
                      >
                        {role === "provider" ? "مزود خدمة" : "عميل"}
                      </span>
                    </div>
                    <Input
                      label="رقم الهاتف"
                      type="tel"
                      placeholder="05xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      dir="ltr"
                      className="text-center text-lg tracking-widest"
                      required
                    />
                    <p className="text-xs text-foreground/50 text-center">
                      سيتم إرسال رمز التحقق إلى تلقرام وواتساب
                    </p>
                    <Button
                      type="submit"
                      className="w-full"
                      isLoading={loading}
                    >
                      إرسال رمز التحقق
                    </Button>
                    <button
                      type="button"
                      onClick={() => setStep("role")}
                      className="w-full text-center text-foreground/70 hover:text-foreground transition-colors"
                    >
                      تغيير نوع الحساب
                    </button>
                  </form>
                )
                : (
                  <form onSubmit={handleVerifyOTP} className="space-y-6">
                    <Input
                      label="رمز التحقق"
                      type="text"
                      placeholder="000000"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, ""))}
                      maxLength={6}
                      dir="ltr"
                      className="text-center text-2xl tracking-[0.5em]"
                      required
                    />
                    <Button
                      type="submit"
                      className="w-full"
                      isLoading={loading}
                    >
                      تأكيد
                    </Button>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={loading}
                        className="flex-1 text-center text-foreground/70 hover:text-foreground transition-colors disabled:opacity-50"
                      >
                        إعادة إرسال الرمز
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStep("phone");
                          setOtp("");
                          setError("");
                        }}
                        className="flex-1 text-center text-foreground/70 hover:text-foreground transition-colors"
                      >
                        تغيير الرقم
                      </button>
                    </div>
                  </form>
                )}
            </Card>

            <p className="text-center text-foreground/50 text-sm mt-6">
              بالمتابعة، أنت توافق على شروط الاستخدام وسياسة الخصوصية
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
