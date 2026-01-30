-- Migration script to update account_type constraint to include 'seeker' and 'provider'
-- Run this script if you have an existing database

-- Drop the old constraint
ALTER TABLE users.users_account_info 
DROP CONSTRAINT IF EXISTS chk_account_type;

-- Add the new constraint with seeker and provider
ALTER TABLE users.users_account_info 
ADD CONSTRAINT chk_account_type 
CHECK (account_type IN ('seeker', 'provider', 'personal', 'business', 'enterprise'));

-- Update default value
ALTER TABLE users.users_account_info 
ALTER COLUMN account_type SET DEFAULT 'seeker';

-- Optional: Update existing 'personal' records to 'seeker' if needed
-- Uncomment the line below if you want to migrate existing data
-- UPDATE users.users_account_info SET account_type = 'seeker' WHERE account_type = 'personal';







