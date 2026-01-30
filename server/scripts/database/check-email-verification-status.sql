-- ============================================================================
-- Check Email Verification Status
-- Use this query to check if email is verified for a user
-- ============================================================================

-- Check email verification status by email
SELECT 
    uc.id as user_id,
    uc.username,
    uc.email,
    uai.email_verified,
    uai.account_status,
    uai.account_type,
    uc.created_at as account_created_at
FROM users.users_credentials uc
LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uc.email = 'test@example.com';  -- Replace with actual email

-- Check email verification status by username
SELECT 
    uc.id as user_id,
    uc.username,
    uc.email,
    uai.email_verified,
    uai.account_status,
    uc.created_at as account_created_at
FROM users.users_credentials uc
LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uc.username = 'test_user';  -- Replace with actual username

-- Check all unverified emails
SELECT 
    uc.id,
    uc.username,
    uc.email,
    uai.email_verified,
    uc.created_at
FROM users.users_credentials uc
LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uai.email_verified = false OR uai.email_verified IS NULL
ORDER BY uc.created_at DESC;

-- Check all verified emails
SELECT 
    uc.id,
    uc.username,
    uc.email,
    uai.email_verified,
    uc.created_at
FROM users.users_credentials uc
JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uai.email_verified = true
ORDER BY uc.created_at DESC;

-- ============================================================================
-- Manually Set Email as Unverified (For Testing)
-- ============================================================================

-- Set email as unverified for testing
UPDATE users.users_account_info 
SET email_verified = false 
WHERE user_id = (
    SELECT id FROM users.users_credentials WHERE email = 'test@example.com'
);

-- Verify the change
SELECT email_verified 
FROM users.users_account_info uai
JOIN users.users_credentials uc ON uai.user_id = uc.id
WHERE uc.email = 'test@example.com';

