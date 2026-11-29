-- Ensure distance-care columns exist (safe to re-run)

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS platform_policies_accepted_at TIMESTAMP;

ALTER TABLE consultation_requests
  ADD COLUMN IF NOT EXISTS meeting_url TEXT;

ALTER TABLE consultation_files
  ADD COLUMN IF NOT EXISTS encryption_iv TEXT;
