import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { cookies } from "next/headers";

// Format phone number to standard format
function formatPhoneNumber(phone: string): string {
    const digits = phone.replace(/\D/g, "");
    if (digits.startsWith("966")) {
        return "+" + digits;
    } else if (digits.startsWith("0")) {
        return "+966" + digits.slice(1);
    } else if (digits.startsWith("5")) {
        return "+966" + digits;
    }
    return "+966" + digits;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { phone, code, role } = body;

        if (!phone || !code || !role) {
            return NextResponse.json(
                { error: "Phone, code, and role are required" },
                { status: 400 },
            );
        }

        const formattedPhone = formatPhoneNumber(phone);
        const supabase = createServerSupabaseClient();

        // Find the OTP code
        const { data: otpRecord, error: otpError } = await supabase
            .from("otp_codes")
            .select("*")
            .eq("phone", formattedPhone)
            .eq("code", code)
            .eq("role", role)
            .eq("used", false)
            .gte("expires_at", new Date().toISOString())
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        if (otpError || !otpRecord) {
            // Check if there's an expired code
            const { data: expiredCode } = await supabase
                .from("otp_codes")
                .select("id")
                .eq("phone", formattedPhone)
                .eq("code", code)
                .eq("used", false)
                .lt("expires_at", new Date().toISOString())
                .limit(1)
                .single();

            if (expiredCode) {
                return NextResponse.json(
                    { error: "رمز التحقق منتهي الصلاحية. أعد الطلب." },
                    { status: 400 },
                );
            }

            // Increment attempts on any matching OTP
            await supabase
                .from("otp_codes")
                .update({
                    attempts: otpRecord?.attempts ? otpRecord.attempts + 1 : 1,
                })
                .eq("phone", formattedPhone)
                .eq("used", false);

            return NextResponse.json(
                { error: "رمز التحقق غير صحيح" },
                { status: 400 },
            );
        }

        // Check max attempts
        if (otpRecord.attempts >= 5) {
            // Mark as used to prevent further attempts
            await supabase
                .from("otp_codes")
                .update({ used: true })
                .eq("id", otpRecord.id);

            return NextResponse.json(
                { error: "تجاوزت عدد المحاولات المسموح. أعد طلب الرمز." },
                { status: 400 },
            );
        }

        // Mark OTP as used
        await supabase
            .from("otp_codes")
            .update({ used: true })
            .eq("id", otpRecord.id);

        // For providers, get data from providers table
        let userInfo: {
            id: string;
            phone: string;
            display_name: string;
            role: string;
        } | null = null;

        if (role === "provider") {
            const digits = formattedPhone.replace(/\D/g, "");
            const phoneVariants = [
                formattedPhone,
                digits,
                digits.startsWith("966") ? digits.slice(3) : digits,
                digits.startsWith("966") ? "0" + digits.slice(3) : "0" + digits,
            ];

            for (const phoneVariant of phoneVariants) {
                const { data: provider } = await supabase
                    .from("providers")
                    .select("id, phone, business_name")
                    .eq("phone", phoneVariant)
                    .maybeSingle();

                if (provider) {
                    userInfo = {
                        id: provider.id,
                        phone: provider.phone,
                        display_name: provider.business_name || formattedPhone,
                        role: "provider",
                    };
                    break;
                }
            }
        } else {
            // For customers, try profiles first
            const { data: profile } = await supabase
                .from("profiles")
                .select("*")
                .eq("phone", formattedPhone)
                .maybeSingle();

            if (profile) {
                userInfo = {
                    id: profile.id,
                    phone: profile.phone,
                    display_name: profile.display_name || formattedPhone,
                    role: "customer",
                };
            }
        }

        // If no user found, create a simple session anyway
        if (!userInfo) {
            userInfo = {
                id: formattedPhone.replace(/\+/g, ""),
                phone: formattedPhone,
                display_name: formattedPhone,
                role: role,
            };
        }

        // Create a session for the user
        // We'll use a simple approach: create/login with email+password
        const devEmail = `user_${formattedPhone.replace(/\+/g, "")}@abeely.app`;
        const devPassword = `otp_${formattedPhone}_${
            process.env.OTP_SECRET || "secret"
        }`;

        // Try to sign in
        const { data: signInData, error: signInError } = await supabase.auth
            .signInWithPassword({
                email: devEmail,
                password: devPassword,
            });

        if (signInError) {
            // If user doesn't exist, create them
            const { data: signUpData, error: signUpError } = await supabase.auth
                .signUp({
                    email: devEmail,
                    password: devPassword,
                    options: {
                        data: {
                            phone: formattedPhone,
                            role: role,
                        },
                    },
                });

            if (signUpError) {
                console.error("Auth error:", signUpError);
                return NextResponse.json(
                    { error: "حدث خطأ في تسجيل الدخول" },
                    { status: 500 },
                );
            }

            return NextResponse.json({
                success: true,
                user: signUpData.user,
                profile: userInfo,
                redirectTo: role === "provider" ? "/provider" : "/customer",
                isNewUser: true,
            });
        }

        return NextResponse.json({
            success: true,
            user: signInData.user,
            profile: userInfo,
            redirectTo: role === "provider" ? "/provider" : "/customer",
            isNewUser: false,
        });
    } catch (error) {
        console.error("Verify OTP error:", error);
        return NextResponse.json(
            { error: "حدث خطأ غير متوقع" },
            { status: 500 },
        );
    }
}
