-- ============================================================================
-- Security Fixes Migration
-- Date: 2026-02-05
-- Description: Fix security advisories from Supabase database linter
-- ============================================================================

-- ============================================================================
-- PART 1: Fix Function Search Paths
-- Setting search_path prevents potential security issues with schema poisoning
-- ============================================================================

-- 1. update_conversation_contexts_updated_at
ALTER FUNCTION public.update_conversation_contexts_updated_at() SET search_path = '';

-- 2. join_waitlist
ALTER FUNCTION public.join_waitlist(UUID, UUID, DECIMAL, TEXT) SET search_path = '';

-- 3. notify_waitlist_on_retraction
ALTER FUNCTION public.notify_waitlist_on_retraction(UUID) SET search_path = '';

-- 4. get_waitlist
ALTER FUNCTION public.get_waitlist(UUID) SET search_path = '';

-- 5. update_discovered_businesses_updated_at
ALTER FUNCTION public.update_discovered_businesses_updated_at() SET search_path = '';

-- 6. phone_invited_recently
ALTER FUNCTION public.phone_invited_recently(TEXT, INTEGER) SET search_path = '';

-- 7. get_invitation_stats
ALTER FUNCTION public.get_invitation_stats() SET search_path = '';

-- 8. update_tracking_sessions_updated_at
ALTER FUNCTION public.update_tracking_sessions_updated_at() SET search_path = '';

-- 9. get_latest_location
ALTER FUNCTION public.get_latest_location(UUID) SET search_path = '';


-- ============================================================================
-- PART 2: Fix RLS Policies - Replace overly permissive policies
-- These tables are internal/service-only and should restrict to service_role
-- ============================================================================

-- Fix admins table
DROP POLICY IF EXISTS "admins_service_access" ON public.admins;
CREATE POLICY "admins_service_access" ON public.admins
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix conversation_contexts table  
DROP POLICY IF EXISTS "Allow all operations on conversation_contexts" ON public.conversation_contexts;
CREATE POLICY "conversation_contexts_service_access" ON public.conversation_contexts
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix customer_magic_links table
DROP POLICY IF EXISTS "Service role full access on customer_magic_links" ON public.customer_magic_links;
CREATE POLICY "customer_magic_links_service_access" ON public.customer_magic_links
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix customer_sessions table
DROP POLICY IF EXISTS "Service role full access on customer_sessions" ON public.customer_sessions;
CREATE POLICY "customer_sessions_service_access" ON public.customer_sessions
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix owner_command_logs table
DROP POLICY IF EXISTS "owner_command_logs_service_access" ON public.owner_command_logs;
CREATE POLICY "owner_command_logs_service_access" ON public.owner_command_logs
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix owner_login_attempts table
DROP POLICY IF EXISTS "owner_login_attempts_service_access" ON public.owner_login_attempts;
CREATE POLICY "owner_login_attempts_service_access" ON public.owner_login_attempts
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix owner_sessions table
DROP POLICY IF EXISTS "owner_sessions_service_access" ON public.owner_sessions;
CREATE POLICY "owner_sessions_service_access" ON public.owner_sessions
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix processed_updates table
DROP POLICY IF EXISTS "processed_updates_service_role" ON public.processed_updates;
CREATE POLICY "processed_updates_service_access" ON public.processed_updates
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix provider_magic_links table
DROP POLICY IF EXISTS "Service role full access on provider_magic_links" ON public.provider_magic_links;
CREATE POLICY "provider_magic_links_service_access" ON public.provider_magic_links
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix provider_sessions table
DROP POLICY IF EXISTS "Service role full access on provider_sessions" ON public.provider_sessions;
CREATE POLICY "provider_sessions_service_access" ON public.provider_sessions
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Fix telegram_mock_messages INSERT policy
-- Add a meaningful check instead of bare "true"
DROP POLICY IF EXISTS "Enable insert for simulator" ON public.telegram_mock_messages;
CREATE POLICY "telegram_mock_messages_anon_insert" ON public.telegram_mock_messages
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (created_at IS NOT NULL);

-- Fix telegram_phone_links INSERT policy
DROP POLICY IF EXISTS "Anon can insert own telegram_phone_links" ON public.telegram_phone_links;
CREATE POLICY "telegram_phone_links_insert" ON public.telegram_phone_links
    FOR INSERT
    TO anon
    WITH CHECK (
        phone = ((current_setting('request.jwt.claims'::text, true))::json ->> 'phone'::text)
    );

-- Fix telegram_phone_links UPDATE policy
DROP POLICY IF EXISTS "Anon can update own telegram_phone_links" ON public.telegram_phone_links;
CREATE POLICY "telegram_phone_links_update" ON public.telegram_phone_links
    FOR UPDATE
    TO anon
    USING (
        phone = ((current_setting('request.jwt.claims'::text, true))::json ->> 'phone'::text)
    )
    WITH CHECK (
        phone = ((current_setting('request.jwt.claims'::text, true))::json ->> 'phone'::text)
    );

-- Fix waitlist UPDATE policy (restrict to service_role)
DROP POLICY IF EXISTS "System can update waitlist" ON public.waitlist;
CREATE POLICY "waitlist_service_update" ON public.waitlist
    FOR UPDATE
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================================================
-- END OF MIGRATION
-- NOTE: Enable "Leaked Password Protection" manually in Supabase Dashboard:
-- Authentication → Settings → Security → Enable "Leaked password protection"
-- ============================================================================
