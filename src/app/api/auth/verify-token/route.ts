import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

interface VerifyTokenRequest {
    token: string;
    telegram_user_id?: number; // For Telegram Mini App verification
}

export async function POST(request: NextRequest) {
    try {
        const body: VerifyTokenRequest = await request.json();
        const { token, telegram_user_id } = body;

        if (!token) {
            return NextResponse.json(
                { error: "Token is required" },
                { status: 400 },
            );
        }

        // Find token
        const { data: magicToken, error: findError } = await supabase
            .from("magic_tokens")
            .select("*")
            .eq("token", token)
            .single();

        if (findError || !magicToken) {
            return NextResponse.json(
                {
                    error: "Token not found or invalid",
                    code: "TOKEN_NOT_FOUND",
                },
                { status: 404 },
            );
        }

        // Check if expired
        if (new Date(magicToken.expires_at) < new Date()) {
            // Delete expired token
            await supabase.from("magic_tokens").delete().eq(
                "id",
                magicToken.id,
            );
            return NextResponse.json(
                { error: "Token has expired", code: "TOKEN_EXPIRED" },
                { status: 410 },
            );
        }

        // Check if already used
        if (magicToken.used_at) {
            return NextResponse.json(
                { error: "Token has already been used", code: "TOKEN_USED" },
                { status: 410 },
            );
        }

        // For Telegram Mini App, verify user_id matches
        if (magicToken.platform === "telegram" && telegram_user_id) {
            // The chat_id stored should match the telegram user id
            if (magicToken.chat_id !== telegram_user_id) {
                return NextResponse.json(
                    {
                        error: "User verification failed",
                        code: "USER_MISMATCH",
                    },
                    { status: 403 },
                );
            }
        }

        // Mark token as used
        await supabase
            .from("magic_tokens")
            .update({ used_at: new Date().toISOString() })
            .eq("id", magicToken.id);

        // Find or create profile
        let { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("phone", magicToken.phone)
            .single();

        if (!profile) {
            // Create new profile
            const { data: newProfile, error: createError } = await supabase
                .from("profiles")
                .insert({
                    id: crypto.randomUUID(),
                    phone: magicToken.phone,
                    role: magicToken.role,
                    display_name: magicToken.role === "provider"
                        ? "مزود"
                        : "عميل",
                })
                .select()
                .single();

            if (createError) {
                console.error("Error creating profile:", createError);
                return NextResponse.json(
                    { error: "Failed to create profile" },
                    { status: 500 },
                );
            }
            profile = newProfile;
        }

        // Generate a session token for the client
        // In production, you'd want to use proper JWT signing
        const sessionData = {
            user_id: profile.id,
            phone: profile.phone,
            role: magicToken.role,
            display_name: profile.display_name,
            redirect: magicToken.role === "provider"
                ? "/provider"
                : "/customer",
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000)
                .toISOString(), // 24 hours
        };

        return NextResponse.json({
            success: true,
            ...sessionData,
        });
    } catch (error) {
        console.error("Verify token error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}

