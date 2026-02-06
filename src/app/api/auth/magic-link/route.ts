import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// Use service role for server-side operations
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

interface MagicLinkRequest {
    phone: string;
    role: "user" | "provider";
    chat_id: number;
    platform: "telegram" | "whatsapp";
}

export async function POST(request: NextRequest) {
    try {
        const body: MagicLinkRequest = await request.json();
        const { phone, role, chat_id, platform } = body;

        // Validate input
        if (!phone || !role || !chat_id || !platform) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 },
            );
        }

        // Check for existing active token for this phone+platform
        const { data: existingToken } = await supabase
            .from("magic_tokens")
            .select("id")
            .eq("phone", phone)
            .eq("platform", platform)
            .is("used_at", null)
            .gt("expires_at", new Date().toISOString())
            .single();

        const isReplacement = !!existingToken;

        // Invalidate all existing tokens for this phone+platform
        await supabase
            .from("magic_tokens")
            .delete()
            .eq("phone", phone)
            .eq("platform", platform);

        // Generate secure token
        const token = crypto.randomBytes(32).toString("hex");

        // Set expiry based on platform
        // Telegram: 5 minutes (will use Mini App anyway)
        // WhatsApp: 2 minutes
        const expiryMinutes = platform === "whatsapp" ? 2 : 5;
        const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

        // Store token
        const { error: insertError } = await supabase
            .from("magic_tokens")
            .insert({
                token,
                phone,
                role,
                chat_id,
                platform,
                expires_at: expiresAt.toISOString(),
            });

        if (insertError) {
            console.error("Error creating magic token:", insertError);
            return NextResponse.json(
                { error: "Failed to create magic link" },
                { status: 500 },
            );
        }

        // Build URL based on platform
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL ||
            "https://abeely.vercel.app";
        let url: string;

        if (platform === "telegram") {
            // Telegram Mini App URL
            const botUsername = role === "provider"
                ? "AbeelySaBot"
                : "AbeelySaBot";
            url = `https://t.me/${botUsername}?startapp=${role}_${token}`;
        } else {
            // WhatsApp - regular web URL
            url = `${baseUrl}/auth/magic?token=${token}`;
        }

        return NextResponse.json({
            success: true,
            url,
            isReplacement,
            expiresIn: expiryMinutes * 60, // seconds
        });
    } catch (error) {
        console.error("Magic link error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}

