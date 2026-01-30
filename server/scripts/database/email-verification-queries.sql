-- ============================================================================
-- Email Verification - Database Queries for Testing
-- 
-- Ye queries use karo email verification testing ke liye
-- Jab email service setup nahi hai, to tokens database me save hote hain
-- ============================================================================

-- ============================================================================
-- 1. Get Latest Verification Token (Use This First!)
-- ============================================================================

-- Latest unused verification token get karo
SELECT 
    ut.id,
    ut.user_id,
    uc.username,
    uc.email,
    ut.token,
    ut.expires_at,
    ut.created_at,
    CASE 
        WHEN ut.expires_at < CURRENT_TIMESTAMP THEN 'Expired'
        WHEN ut.is_used = true THEN 'Already Used'
        ELSE 'Valid'
    END as token_status
FROM users.user_tokens ut
JOIN users.users_credentials uc ON ut.user_id = uc.id
WHERE ut.token_type = 'email_verification'
AND ut.is_used = false
ORDER BY ut.created_at DESC
LIMIT 1;

-- ============================================================================
-- 2. Get All Verification Tokens for a User
-- ============================================================================

-- Specific user ke sab verification tokens
SELECT 
    ut.token,
    ut.expires_at,
    ut.is_used,
    ut.used_at,
    ut.created_at,
    CASE 
        WHEN ut.expires_at < CURRENT_TIMESTAMP THEN 'Expired'
        WHEN ut.is_used = true THEN 'Used'
        ELSE 'Valid'
    END as status
FROM users.user_tokens ut
WHERE ut.token_type = 'email_verification'
AND ut.user_id = '<USER_ID_HERE>'
ORDER BY ut.created_at DESC;

-- ============================================================================
-- 3. Check Email Verification Status
-- ============================================================================

-- Check if user's email is verified
SELECT 
    uc.id,
    uc.username,
    uc.email,
    uai.email_verified,
    uai.account_status,
    uc.created_at
FROM users.users_credentials uc
LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE uc.email = 'user@example.com';  -- Replace with actual email

-- ============================================================================
-- 4. Get User ID from Email/Username
-- ============================================================================

-- User ID find karo email se
SELECT id, username, email 
FROM users.users_credentials 
WHERE email = 'user@example.com';  -- Replace with actual email

-- User ID find karo username se
SELECT id, username, email 
FROM users.users_credentials 
WHERE username = 'test_user';  -- Replace with actual username

-- ============================================================================
-- 5. Manual Email Verification (If Needed)
-- ============================================================================

-- Direct email verified status update karo (testing ke liye)
-- USE THIS ONLY FOR TESTING!
UPDATE users.users_account_info 
SET email_verified = true 
WHERE user_id = '<USER_ID_HERE>';

-- Verification token ko manually mark as used (testing ke liye)
UPDATE users.user_tokens 
SET is_used = true, used_at = CURRENT_TIMESTAMP 
WHERE id = '<TOKEN_ID_HERE>';

-- ============================================================================
-- 6. Get Active Verification Tokens (All Users)
-- ============================================================================

-- Sab active (unused, not expired) verification tokens
SELECT 
    uc.email,
    uc.username,
    ut.token,
    ut.expires_at,
    ut.created_at,
    EXTRACT(EPOCH FROM (ut.expires_at - CURRENT_TIMESTAMP))/3600 as hours_until_expiry
FROM users.user_tokens ut
JOIN users.users_credentials uc ON ut.user_id = uc.id
WHERE ut.token_type = 'email_verification'
AND ut.is_used = false
AND ut.expires_at > CURRENT_TIMESTAMP
ORDER BY ut.created_at DESC;

-- ============================================================================
-- 7. Clean Up Expired Tokens
-- ============================================================================

-- Expired tokens delete karo (cleanup)
DELETE FROM users.user_tokens 
WHERE token_type = 'email_verification'
AND expires_at < CURRENT_TIMESTAMP;

-- Count expired tokens
SELECT COUNT(*) as expired_tokens_count
FROM users.user_tokens 
WHERE token_type = 'email_verification'
AND expires_at < CURRENT_TIMESTAMP;

-- ============================================================================
-- 8. Quick Verification Check (Copy-Paste Ready)
-- ============================================================================

-- Step 1: Latest token get karo (use this in Postman)
SELECT token 
FROM users.user_tokens 
WHERE token_type = 'email_verification' 
AND is_used = false 
AND expires_at > CURRENT_TIMESTAMP
ORDER BY created_at DESC 
LIMIT 1;

-- Step 2: After verification, check status
SELECT 
    uc.email,
    uai.email_verified,
    ut.is_used,
    ut.used_at
FROM users.user_tokens ut
JOIN users.users_credentials uc ON ut.user_id = uc.id
JOIN users.users_account_info uai ON uc.id = uai.user_id
WHERE ut.token = '<TOKEN_HERE>'  -- Replace with actual token
LIMIT 1;

-- ============================================================================
-- 9. Get Verification Token by User Email
-- ============================================================================

-- Specific email ke liye verification token
SELECT 
    ut.token,
    ut.expires_at,
    ut.is_used,
    ut.created_at
FROM users.user_tokens ut
JOIN users.users_credentials uc ON ut.user_id = uc.id
WHERE uc.email = 'user@example.com'  -- Replace with actual email
AND ut.token_type = 'email_verification'
AND ut.is_used = false
AND ut.expires_at > CURRENT_TIMESTAMP
ORDER BY ut.created_at DESC
LIMIT 1;

-- ============================================================================
-- 10. View All Users with Verification Status
-- ============================================================================

-- Sab users ke email verification status
SELECT 
    uc.id,
    uc.username,
    uc.email,
    uai.email_verified,
    uai.phone_verified,
    uai.account_status,
    uc.created_at as account_created,
    (SELECT COUNT(*) 
     FROM users.user_tokens 
     WHERE user_id = uc.id 
     AND token_type = 'email_verification' 
     AND is_used = false 
     AND expires_at > CURRENT_TIMESTAMP) as active_tokens_count
FROM users.users_credentials uc
LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
ORDER BY uc.created_at DESC;

-- ============================================================================
-- 11. Complete Verification Flow Check
-- ============================================================================

-- Complete check - user, account, and verification token status
SELECT 
    uc.id as user_id,
    uc.username,
    uc.email,
    uai.email_verified,
    uai.account_status,
    ut.token as verification_token,
    ut.expires_at as token_expires_at,
    ut.is_used as token_used,
    CASE 
        WHEN uai.email_verified = true THEN '✅ Email Verified'
        WHEN ut.token IS NULL THEN '❌ No Token Generated'
        WHEN ut.is_used = true THEN '⚠️ Token Already Used'
        WHEN ut.expires_at < CURRENT_TIMESTAMP THEN '⏰ Token Expired'
        ELSE '📧 Token Active - Verify Now'
    END as verification_status
FROM users.users_credentials uc
LEFT JOIN users.users_account_info uai ON uc.id = uai.user_id
LEFT JOIN (
    SELECT user_id, token, expires_at, is_used
    FROM users.user_tokens
    WHERE token_type = 'email_verification'
    AND is_used = false
    AND expires_at > CURRENT_TIMESTAMP
    ORDER BY created_at DESC
    LIMIT 1
) ut ON uc.id = ut.user_id
WHERE uc.email = 'user@example.com';  -- Replace with actual email

-- ============================================================================
-- Testing Commands (Quick Reference)
-- ============================================================================

/*
-- QUICK TESTING STEPS:

1. Create Account (via API or SQL)
2. Get Token:
   SELECT token FROM users.user_tokens 
   WHERE token_type = 'email_verification' 
   AND is_used = false 
   ORDER BY created_at DESC LIMIT 1;

3. Use token in API:
   POST /api/auth/verify-email
   Body: { "token": "paste-token-here" }

4. Check if verified:
   SELECT email_verified FROM users.users_account_info 
   WHERE user_id = '<user-id>';
*/

-- ============================================================================
-- Helper Functions (Optional - Create if needed)
-- ============================================================================

-- Function to get latest verification token for email
CREATE OR REPLACE FUNCTION users.get_verification_token(user_email TEXT)
RETURNS TABLE(token TEXT, expires_at TIMESTAMP, is_used BOOLEAN) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ut.token,
        ut.expires_at,
        ut.is_used
    FROM users.user_tokens ut
    JOIN users.users_credentials uc ON ut.user_id = uc.id
    WHERE uc.email = user_email
    AND ut.token_type = 'email_verification'
    AND ut.is_used = false
    AND ut.expires_at > CURRENT_TIMESTAMP
    ORDER BY ut.created_at DESC
    LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Usage:
-- SELECT * FROM users.get_verification_token('user@example.com');

-- ============================================================================
-- End of Queries
-- ============================================================================

