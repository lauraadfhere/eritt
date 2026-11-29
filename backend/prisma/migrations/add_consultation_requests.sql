-- Add consultation request workflow enhancements
-- This migration adds fields for consent, file sharing, and request status

-- Create enum for consultation request status
CREATE TYPE "ConsultationRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED');

-- Create consultation_requests table
CREATE TABLE "consultation_requests" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "patient_id" UUID NOT NULL REFERENCES "patients"("id") ON DELETE CASCADE,
  "doctor_id" UUID NOT NULL REFERENCES "doctors"("id") ON DELETE CASCADE,
  "specialization" TEXT NOT NULL,
  "consultation_type" "ConsultationType" NOT NULL,
  "preferred_date" TIMESTAMP,
  "reason" TEXT NOT NULL,
  "status" "ConsultationRequestStatus" NOT NULL DEFAULT 'PENDING',
  "consent_accepted" BOOLEAN NOT NULL DEFAULT false,
  "consent_accepted_at" TIMESTAMP,
  "privacy_policy_accepted" BOOLEAN NOT NULL DEFAULT false,
  "file_sharing_consent" BOOLEAN NOT NULL DEFAULT false,
  "doctor_response" TEXT,
  "doctor_responded_at" TIMESTAMP,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create consultation_files table for encrypted file uploads
CREATE TABLE "consultation_files" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "consultation_request_id" UUID NOT NULL REFERENCES "consultation_requests"("id") ON DELETE CASCADE,
  "file_name" TEXT NOT NULL,
  "file_type" TEXT NOT NULL,
  "file_size" INTEGER NOT NULL,
  "encrypted_url" TEXT NOT NULL,
  "encryption_key_hash" TEXT NOT NULL,
  "uploaded_by" UUID NOT NULL REFERENCES "users"("id"),
  "is_medical_record" BOOLEAN DEFAULT false,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create consent_logs table for audit trail
CREATE TABLE "consent_logs" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "consultation_request_id" UUID NOT NULL REFERENCES "consultation_requests"("id") ON DELETE CASCADE,
  "consent_type" TEXT NOT NULL,
  "consent_text" TEXT NOT NULL,
  "ip_address" TEXT,
  "user_agent" TEXT,
  "accepted_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX "idx_consultation_requests_patient" ON "consultation_requests"("patient_id");
CREATE INDEX "idx_consultation_requests_doctor" ON "consultation_requests"("doctor_id");
CREATE INDEX "idx_consultation_requests_status" ON "consultation_requests"("status");
CREATE INDEX "idx_consultation_files_request" ON "consultation_files"("consultation_request_id");
CREATE INDEX "idx_consent_logs_user" ON "consent_logs"("user_id");
CREATE INDEX "idx_consent_logs_request" ON "consent_logs"("consultation_request_id");

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_consultation_requests_updated_at BEFORE UPDATE ON "consultation_requests"
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
