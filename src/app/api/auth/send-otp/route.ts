import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";

// Generate 6 digit OTP
function generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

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
        const { phone, role } = body;

        if (!phone || !role) {
            return NextResponse.json(
                { error: "Phone and role are required" },
                { status: 400 },
            );
        }

        if (!["customer", "provider"].includes(role)) {
            return NextResponse.json(
                { error: "Invalid role" },
                { status: 400 },
            );
        }

        const formattedPhone = formatPhoneNumber(phone);
        const supabase = createServerSupabaseClient();

        // Generate all possible phone formats
        const digits = phone.replace(/\D/g, "");
        const phoneVariants = [
            formattedPhone, // +966xxxxxxxxx
            digits, // 966xxxxxxxxx or 05xxxxxxxx
            digits.startsWith("966") ? digits.slice(3) : digits, // xxxxxxxxx
            digits.startsWith("966") ? "0" + digits.slice(3) : digits, // 0xxxxxxxxx
            digits.startsWith("0") ? "+966" + digits.slice(1) : "+966" + digits, // +966xxxxxxxxx
        ];

        // Find user's chat_id based on role
        let telegramChatId: string | null = null;

        if (role === "provider") {
            // Search in providers table
            for (const phoneVariant of phoneVariants) {
                const { data } = await supabase
                    .from("providers")
                    .select("telegram_chat_id, phone, business_name")
                    .eq("phone", phoneVariant)
                    .maybeSingle();
                if (data?.telegram_chat_id) {
                    telegramChatId = data.telegram_chat_id;
                    break;
                }
            }
        } else {
            // For customers, try profiles first then telegram_conversations
            for (const phoneVariant of phoneVariants) {
                const { data } = await supabase
                    .from("profiles")
                    .select("telegram_chat_id, phone")
                    .eq("phone", phoneVariant)
                    .maybeSingle();
                if (data?.telegram_chat_id) {
                    telegramChatId = data.telegram_chat_id;
                    break;
                }
            }
        }

        // Generate OTP
        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        // Invalidate previous OTPs for this phone
        await supabase
            .from("otp_codes")
            .update({ used: true })
            .eq("phone", formattedPhone)
            .eq("used", false);

        // Track where we sent
        let sentToTelegram = false;
        let sentToWhatsapp = false;
        const sentTo: string[] = [];

        // Send to Telegram if has chat_id
        if (telegramChatId) {
            try {
                const telegramResponse = await sendTelegramOTP(
                    telegramChatId,
                    otp,
                    role,
                );
                sentToTelegram = telegramResponse;
                if (sentToTelegram) sentTo.push("تلقرام");
            } catch (e) {
                console.error("Failed to send Telegram OTP:", e);
            }
        }

        // Send to WhatsApp using Business API (works without prior registration)
        try {
            const whatsappResponse = await sendWhatsAppOTP(
                formattedPhone,
                otp,
                role,
            );
            sentToWhatsapp = whatsappResponse;
            if (sentToWhatsapp) sentTo.push("واتساب");
        } catch (e) {
            console.error("Failed to send WhatsApp OTP:", e);
        }

        // If we couldn't send to any platform
        if (!sentToTelegram && !sentToWhatsapp) {
            return NextResponse.json(
                {
                    error:
                        "لم نتمكن من إرسال رمز التحقق. تأكد من تسجيلك في أحد البوتات.",
                    needsRegistration: true,
                },
                { status: 400 },
            );
        }

        // Store OTP in database
        const { error: insertError } = await supabase
            .from("otp_codes")
            .insert({
                phone: formattedPhone,
                code: otp,
                role,
                expires_at: expiresAt.toISOString(),
                sent_to_telegram: sentToTelegram,
                sent_to_whatsapp: sentToWhatsapp,
            });

        if (insertError) {
            console.error("Failed to store OTP:", insertError);
            return NextResponse.json(
                { error: "حدث خطأ في حفظ رمز التحقق" },
                { status: 500 },
            );
        }

        return NextResponse.json({
            success: true,
            message: `تم إرسال رمز التحقق إلى ${sentTo.join(" و ")}`,
            sentTo,
            expiresIn: 300, // 5 minutes in seconds
        });
    } catch (error) {
        console.error("Send OTP error:", error);
        return NextResponse.json(
            { error: "حدث خطأ غير متوقع" },
            { status: 500 },
        );
    }
}

// Send OTP via Telegram Bot
async function sendTelegramOTP(
    chatId: string,
    otp: string,
    role: string,
): Promise<boolean> {
    const botToken = role === "provider"
        ? process.env.PROVIDER_BOT_TOKEN
        : process.env.TELEGRAM_BOT_TOKEN;

    if (!botToken) {
        console.error("Telegram bot token not configured for role:", role);
        return false;
    }

    const message = `🔐 *رمز التحقق الخاص بك*

\`${otp}\`

⏱ صالح لمدة 5 دقائق
⚠️ لا تشاركه مع أحد`;

    try {
        const response = await fetch(
            `https://api.telegram.org/bot${botToken}/sendMessage`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: message,
                    parse_mode: "Markdown",
                }),
            },
        );

        const data = await response.json();
        return data.ok === true;
    } catch (error) {
        console.error("Telegram API error:", error);
        return false;
    }
}

// Send OTP via WhatsApp Business API
async function sendWhatsAppOTP(
    phone: string,
    otp: string,
    role: string,
): Promise<boolean> {
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = role === "provider"
        ? process.env.WHATSAPP_PROVIDER_PHONE_ID
        : process.env.WHATSAPP_CUSTOMER_PHONE_ID;

    if (!accessToken || !phoneNumberId) {
        console.error("WhatsApp credentials not configured");
        return false;
    }

    // Remove + from phone for WhatsApp API
    const whatsappPhone = phone.replace("+", "");

    try {
        const response = await fetch(
            `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    messaging_product: "whatsapp",
                    recipient_type: "individual",
                    to: whatsappPhone,
                    type: "template",
                    template: {
                        name: "otp_verification",
                        language: { code: "ar" },
                        components: [
                            {
                                type: "body",
                                parameters: [
                                    { type: "text", text: otp },
                                ],
                            },
                            {
                                type: "button",
                                sub_type: "url",
                                index: "0",
                                parameters: [
                                    { type: "text", text: otp },
                                ],
                            },
                        ],
                    },
                }),
            },
        );

        const data = await response.json();
        return !data.error;
    } catch (error) {
        console.error("WhatsApp API error:", error);
        return false;
    }
}
