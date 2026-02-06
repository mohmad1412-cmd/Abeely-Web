-- Migration: Create magic_tokens table for bot-to-web authentication
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS magic_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'provider')),
  chat_id BIGINT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('telegram', 'whatsapp')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_magic_tokens_token ON magic_tokens(token);
CREATE INDEX IF NOT EXISTS idx_magic_tokens_phone_platform ON magic_tokens(phone, platform);

-- Enable RLS
ALTER TABLE magic_tokens ENABLE ROW LEVEL SECURITY;

-- Policy: Allow service role full access (for API)
CREATE POLICY "Service role can manage magic tokens"
  ON magic_tokens
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Optional: Auto-cleanup expired tokens (run periodically)
-- DELETE FROM magic_tokens WHERE expires_at < NOW();
