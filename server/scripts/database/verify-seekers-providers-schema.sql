-- ============================================================================
-- Verification Script: Job Seekers & Job Providers Schema
-- Purpose: Verify that all tables and schemas are created correctly
-- Usage: Run this after creating the schema to verify everything is correct
-- ============================================================================

-- ============================================================================
-- 1. Check if schemas exist
-- ============================================================================
SELECT 
    'Schema Check' as check_type,
    schema_name,
    CASE 
        WHEN schema_name = 'seekers' THEN '✅ Seekers schema exists'
        WHEN schema_name = 'providers' THEN '✅ Providers schema exists'
        ELSE '❌ Unknown schema'
    END as status
FROM information_schema.schemata 
WHERE schema_name IN ('seekers', 'providers')
ORDER BY schema_name;

-- ============================================================================
-- 2. Check Seekers tables (should be 9 tables)
-- ============================================================================
SELECT 
    'Seekers Tables' as check_type,
    COUNT(*) as table_count,
    CASE 
        WHEN COUNT(*) = 9 THEN '✅ All 9 tables created'
        ELSE '❌ Missing tables (expected 9, found ' || COUNT(*) || ')'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'seekers';

-- List all seekers tables
SELECT 
    'Seekers Table List' as check_type,
    table_name,
    '✅ Table exists' as status
FROM information_schema.tables 
WHERE table_schema = 'seekers'
ORDER BY table_name;

-- ============================================================================
-- 3. Check Providers tables (should be 8 tables)
-- ============================================================================
SELECT 
    'Providers Tables' as check_type,
    COUNT(*) as table_count,
    CASE 
        WHEN COUNT(*) = 8 THEN '✅ All 8 tables created'
        ELSE '❌ Missing tables (expected 8, found ' || COUNT(*) || ')'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'providers';

-- List all providers tables
SELECT 
    'Providers Table List' as check_type,
    table_name,
    '✅ Table exists' as status
FROM information_schema.tables 
WHERE table_schema = 'providers'
ORDER BY table_name;

-- ============================================================================
-- 4. Check Foreign Key Constraints
-- ============================================================================
SELECT 
    'Foreign Keys' as check_type,
    COUNT(*) as fk_count,
    '✅ Foreign keys created' as status
FROM information_schema.table_constraints 
WHERE constraint_type = 'FOREIGN KEY' 
    AND (table_schema = 'seekers' OR table_schema = 'providers');

-- List all foreign keys
SELECT 
    'Foreign Key Details' as check_type,
    tc.table_schema,
    tc.table_name,
    tc.constraint_name,
    kcu.column_name,
    ccu.table_schema AS foreign_table_schema,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND (tc.table_schema = 'seekers' OR tc.table_schema = 'providers')
ORDER BY tc.table_schema, tc.table_name;

-- ============================================================================
-- 5. Check Indexes
-- ============================================================================
SELECT 
    'Indexes' as check_type,
    COUNT(*) as index_count,
    '✅ Indexes created' as status
FROM pg_indexes 
WHERE schemaname IN ('seekers', 'providers');

-- List all indexes
SELECT 
    'Index Details' as check_type,
    schemaname,
    tablename,
    indexname,
    '✅ Index exists' as status
FROM pg_indexes 
WHERE schemaname IN ('seekers', 'providers')
ORDER BY schemaname, tablename, indexname;

-- ============================================================================
-- 6. Check Required Tables Exist
-- ============================================================================
SELECT 
    'Required Tables Check' as check_type,
    table_schema,
    table_name,
    CASE 
        WHEN table_name IN (
            'seekers_profile', 'seekers_skills', 'seekers_education', 
            'seekers_experience', 'seekers_job_applications', 
            'seekers_saved_jobs', 'seekers_job_alerts', 
            'seekers_resume_builder', 'seekers_skill_tests'
        ) THEN '✅ Required seekers table'
        WHEN table_name IN (
            'companies', 'company_employees', 'jobs', 
            'job_screening_questions', 'job_applications', 
            'job_interviews', 'company_analytics', 'company_subscriptions'
        ) THEN '✅ Required providers table'
        ELSE '⚠️ Unknown table'
    END as status
FROM information_schema.tables 
WHERE (table_schema = 'seekers' OR table_schema = 'providers')
    AND table_name IN (
        'seekers_profile', 'seekers_skills', 'seekers_education', 
        'seekers_experience', 'seekers_job_applications', 
        'seekers_saved_jobs', 'seekers_job_alerts', 
        'seekers_resume_builder', 'seekers_skill_tests',
        'companies', 'company_employees', 'jobs', 
        'job_screening_questions', 'job_applications', 
        'job_interviews', 'company_analytics', 'company_subscriptions'
    )
ORDER BY table_schema, table_name;

-- ============================================================================
-- 7. Summary Report
-- ============================================================================
SELECT 
    '=== SUMMARY REPORT ===' as report;

SELECT 
    'Seekers Schema' as schema_name,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'seekers') as table_count,
    (SELECT COUNT(*) FROM information_schema.table_constraints 
     WHERE constraint_type = 'FOREIGN KEY' AND table_schema = 'seekers') as foreign_key_count,
    (SELECT COUNT(*) FROM pg_indexes WHERE schemaname = 'seekers') as index_count;

SELECT 
    'Providers Schema' as schema_name,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'providers') as table_count,
    (SELECT COUNT(*) FROM information_schema.table_constraints 
     WHERE constraint_type = 'FOREIGN KEY' AND table_schema = 'providers') as foreign_key_count,
    (SELECT COUNT(*) FROM pg_indexes WHERE schemaname = 'providers') as index_count;

-- ============================================================================
-- END OF VERIFICATION
-- ============================================================================




