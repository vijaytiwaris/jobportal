-- Script to approve all pending jobs
-- This will make all pending jobs visible on the search page

UPDATE providers.jobs
SET admin_status = 'approved',
    admin_reviewed_at = CURRENT_TIMESTAMP,
    updated_at = CURRENT_TIMESTAMP
WHERE admin_status = 'pending'
  AND job_status = 'active';

-- Verify the update
SELECT 
    id,
    job_title,
    admin_status,
    job_status,
    admin_reviewed_at
FROM providers.jobs
WHERE admin_status = 'approved'
ORDER BY created_at DESC
LIMIT 10;


