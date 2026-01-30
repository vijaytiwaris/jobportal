-- ============================================================================
-- Quick Check: Which Tables Exist?
-- Purpose: Simple query to check if all required tables exist
-- ============================================================================

-- Check all tables in users schema
SELECT 
    table_name,
    CASE 
        WHEN table_name IN (
            'users_credentials',
            'users_account_info', 
            'users_logging_details',
            'user_tokens',
            'refresh_tokens'
        ) THEN '✅ Required'
        ELSE '📝 Additional'
    END as status
FROM information_schema.tables
WHERE table_schema = 'users'
ORDER BY 
    CASE status
        WHEN '✅ Required' THEN 1
        ELSE 2
    END,
    table_name;

-- ============================================================================
-- Detailed Check: Missing Tables
-- ============================================================================

-- Check which required tables are missing
WITH required_tables AS (
    SELECT unnest(ARRAY[
        'users_credentials',
        'users_account_info',
        'users_logging_details',
        'user_tokens',
        'refresh_tokens'
    ]) as table_name
),
existing_tables AS (
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'users'
)
SELECT 
    rt.table_name,
    CASE 
        WHEN et.table_name IS NULL THEN '❌ MISSING'
        ELSE '✅ EXISTS'
    END as status
FROM required_tables rt
LEFT JOIN existing_tables et ON rt.table_name = et.table_name
ORDER BY status DESC, rt.table_name;

-- ============================================================================
-- Table Count Check
-- ============================================================================

-- Count total tables in users schema
SELECT 
    COUNT(*) as total_tables,
    COUNT(*) FILTER (WHERE table_name IN (
        'users_credentials',
        'users_account_info',
        'users_logging_details',
        'user_tokens',
        'refresh_tokens'
    )) as required_tables_count,
    CASE 
        WHEN COUNT(*) FILTER (WHERE table_name IN (
            'users_credentials',
            'users_account_info',
            'users_logging_details',
            'user_tokens',
            'refresh_tokens'
        )) = 5 THEN '✅ All tables exist!'
        ELSE '⚠️  Some tables are missing. Run master-database-setup.sql'
    END as status
FROM information_schema.tables
WHERE table_schema = 'users';

-- ============================================================================
-- Column Check: user_tokens table (Most Important for Email Verification)
-- ============================================================================

-- Check if user_tokens table exists and has required columns
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'users'
AND table_name = 'user_tokens'
ORDER BY ordinal_position;

-- If no rows returned, table doesn't exist!

-- ============================================================================
-- Quick One-Liner Check
-- ============================================================================

-- Simplest check: Does user_tokens table exist?
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM information_schema.tables 
            WHERE table_schema = 'users' 
            AND table_name = 'user_tokens'
        ) THEN '✅ user_tokens table exists'
        ELSE '❌ user_tokens table NOT found - Run master-database-setup.sql'
    END as check_result;

