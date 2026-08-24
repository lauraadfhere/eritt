-- Migration: structured clinical report fields, AI pre-screen, and audit log
-- Apply with: psql $DATABASE_URL -f this_file.sql

-- AI pre-screen JSON output on cases
ALTER TABLE consultation_requests
  ADD COLUMN IF NOT EXISTS ai_pre_screen       JSONB,
  ADD COLUMN IF NOT EXISTS report_findings      TEXT,
  ADD COLUMN IF NOT EXISTS report_recommendations TEXT,
  ADD COLUMN IF NOT EXISTS report_prescriptions JSONB,
  ADD COLUMN IF NOT EXISTS report_follow_up     TEXT,
  ADD COLUMN IF NOT EXISTS report_issued_at     TIMESTAMPTZ;

-- Audit log table
CREATE TABLE IF NOT EXISTS audit_logs (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id                UUID NOT NULL REFERENCES users(id),
  actor_role              TEXT NOT NULL,
  action                  TEXT NOT NULL,
  resource_type           TEXT NOT NULL,
  resource_id             TEXT NOT NULL,
  consultation_request_id UUID REFERENCES consultation_requests(id),
  metadata                JSONB,
  ip_address              TEXT,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_logs_actor_id_idx              ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS audit_logs_resource_idx              ON audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS audit_logs_consultation_request_idx  ON audit_logs(consultation_request_id);
