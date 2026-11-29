-- Add ConsultationReview model for patient reviews and doctor ratings

CREATE TABLE "consultation_reviews" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "consultationRequestId" TEXT NOT NULL UNIQUE,
    "patientId" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT false,
    "doctorReply" TEXT,
    "doctorRepliedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "consultation_reviews_consultationRequestId_fkey" FOREIGN KEY ("consultationRequestId") REFERENCES "consultation_requests" ("id") ON DELETE CASCADE,
    CONSTRAINT "consultation_reviews_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patients" ("id") ON DELETE RESTRICT,
    CONSTRAINT "consultation_reviews_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "doctors" ("id") ON DELETE RESTRICT
);

-- Create indexes for performance
CREATE INDEX "consultation_reviews_doctorId_idx" ON "consultation_reviews"("doctorId");
CREATE INDEX "consultation_reviews_patientId_idx" ON "consultation_reviews"("patientId");
CREATE INDEX "consultation_reviews_rating_idx" ON "consultation_reviews"("rating");
CREATE INDEX "consultation_reviews_createdAt_idx" ON "consultation_reviews"("createdAt");
