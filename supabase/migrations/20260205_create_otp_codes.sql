-- Create OTP codes table for web login verification
-- OTP is sent to user's bots (Telegram/WhatsApp) when logging in directly to website

CREATE TABLE IF NOT EXISTS otp_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone TEXT NOT NULL,
    code TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('customer', 'provider')),
    expires_at TIMESTAMPTZ NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    attempts INTEGER DEFAULT 0,
    sent_to_telegram BOOLEAN DEFAULT FALSE,
    sent_to_whatsapp BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookup
CREATE INDEX IF NOT EXISTS idx_otp_phone_code ON otp_codes(phone, code, used);
CREATE INDEX IF NOT EXISTS idx_otp_expires ON otp_codes(expires_at) WHERE NOT used;

-- Auto-cleanup old OTP codes (older than 1 hour)
CREATE OR REPLACE FUNCTION cleanup_expired_otp_codes()
RETURNS void AS $$
BEGIN
    DELETE FROM otp_codes WHERE expires_at < NOW() - INTERVAL '1 hour';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS policies
ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;

-- Only service role can access OTP codes
CREATE POLICY "Service role full access to otp_codes"
    ON otp_codes
    FOR ALL
    USING (auth.role() = 'service_role');

COMMENT ON TABLE otp_codes IS 'Stores OTP verification codes for web login. Codes are sent to Telegram/WhatsApp bots.';
