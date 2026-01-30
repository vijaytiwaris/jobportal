-- ============================================================================
-- Fix Account Type Constraint - Add 'seeker' and 'provider' support
-- ============================================================================
-- Run this script in your PostgreSQL database to update the constraint
-- This allows account_type to be: 'seeker', 'provider', 'personal', 'business', 'enterprise'

BEGIN;

-- Step 1: Drop the existing constraint
ALTER TABLE users.users_account_info 
DROP CONSTRAINT IF EXISTS chk_account_type;

-- Step 2: Add the new constraint with seeker and provider
ALTER TABLE users.users_account_info 
ADD CONSTRAINT chk_account_type 
CHECK (account_type IN ('seeker', 'provider', 'personal', 'business', 'enterprise'));

-- Step 3: Update default value to 'seeker'
ALTER TABLE users.users_account_info 
ALTER COLUMN account_type SET DEFAULT 'seeker';

-- Step 4: Verify the constraint was updated
-- You can run this query to check:
-- SELECT conname, pg_get_constraintdef(oid) 
-- FROM pg_constraint 
-- WHERE conrelid = 'users.users_account_info'::regclass 
-- AND conname = 'chk_account_type';

COMMIT;

-- ============================================================================
-- Optional: If you want to migrate existing 'personal' records to 'seeker'
-- Uncomment the line below:
-- ============================================================================
-- UPDATE users.users_account_info 
-- SET account_type = 'seeker' 
-- WHERE account_type = 'personal';







