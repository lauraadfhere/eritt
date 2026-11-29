-- Consultation workflow migration (run if tables already exist)
-- Adds payment, manual review, and report fields

DO $$ BEGIN
  CREATE TYPE "RequestType" AS ENUM ('DOCTOR_SELECT', 'MANUAL_REVIEW');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "ConsultationRequestStatus" ADD VALUE IF NOT EXISTS 'AWAITING_PAYMENT';
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "ConsultationRequestStatus" ADD VALUE IF NOT EXISTS 'PAID';
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "ConsultationRequestStatus" ADD VALUE IF NOT EXISTS 'IN_REVIEW';
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE "ConsultationRequestStatus" ADD VALUE IF NOT EXISTS 'REPORT_READY';
EXCEPTION WHEN others THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'REFUNDED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE consultation_requests
  ADD COLUMN IF NOT EXISTS request_type "RequestType" DEFAULT 'DOCTOR_SELECT',
  ADD COLUMN IF NOT EXISTS description_html TEXT,
  ADD COLUMN IF NOT EXISTS quoted_price DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS price_quoted_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS payment_status "PaymentStatus" DEFAULT 'PENDING',
  ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS diagnosis_report TEXT,
  ADD COLUMN IF NOT EXISTS report_pdf_url TEXT,
  ADD COLUMN IF NOT EXISTS secure_access_token TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS meeting_url TEXT;

ALTER TABLE consultation_requests
  ALTER COLUMN doctor_id DROP NOT NULL;

ALTER TABLE consultation_files
  ADD COLUMN IF NOT EXISTS encryption_iv TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_consultation_requests_token ON consultation_requests(secure_access_token);
