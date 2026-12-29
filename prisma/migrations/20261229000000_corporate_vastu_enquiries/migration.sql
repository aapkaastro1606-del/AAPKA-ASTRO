-- Additive migration: Add corporate_vastu_enquiries table for Corporate & Industrial Vastu Consultancy.
-- Zero modifications, renames, or drops on any existing table.

CREATE TABLE IF NOT EXISTS "public"."corporate_vastu_enquiries" (
  "id" TEXT NOT NULL,
  "reference_code" TEXT NOT NULL,
  "full_name" TEXT NOT NULL,
  "designation" TEXT NOT NULL,
  "designation_other" TEXT,
  "company_name" TEXT NOT NULL,
  "industry" TEXT NOT NULL,
  "industry_other" TEXT,
  "city_state" TEXT NOT NULL,
  "business_email" TEXT NOT NULL,
  "contact_number" TEXT NOT NULL,
  "property_type" TEXT NOT NULL,
  "property_type_other" TEXT,
  "approximate_area_sq_ft" DOUBLE PRECISION,
  "consultation_required" TEXT NOT NULL,
  "project_details" TEXT NOT NULL,
  "consent_given" BOOLEAN NOT NULL DEFAULT true,
  "consent_text" TEXT NOT NULL,
  "consent_version" TEXT NOT NULL DEFAULT 'corporate-vastu-v1.0',
  "consent_timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "status" TEXT NOT NULL DEFAULT 'NEW',
  "private_notes" TEXT,
  "owner_email_status" TEXT,
  "owner_email_error" TEXT,
  "client_email_status" TEXT,
  "client_email_error" TEXT,
  "ip_address" TEXT,
  "user_agent" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "corporate_vastu_enquiries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "corporate_vastu_enquiries_reference_code_key" ON "public"."corporate_vastu_enquiries"("reference_code");
CREATE INDEX IF NOT EXISTS "corporate_vastu_enquiries_status_idx" ON "public"."corporate_vastu_enquiries"("status");
CREATE INDEX IF NOT EXISTS "corporate_vastu_enquiries_industry_idx" ON "public"."corporate_vastu_enquiries"("industry");
CREATE INDEX IF NOT EXISTS "corporate_vastu_enquiries_consultation_required_idx" ON "public"."corporate_vastu_enquiries"("consultation_required");
CREATE INDEX IF NOT EXISTS "corporate_vastu_enquiries_business_email_idx" ON "public"."corporate_vastu_enquiries"("business_email");
CREATE INDEX IF NOT EXISTS "corporate_vastu_enquiries_created_at_idx" ON "public"."corporate_vastu_enquiries"("created_at");
