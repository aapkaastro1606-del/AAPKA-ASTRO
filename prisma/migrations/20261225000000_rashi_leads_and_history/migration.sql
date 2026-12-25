-- Additive migration: Extend kundli_leads to support unified KUNDLI & RASHI leads
-- with tool usage history, unknown birth time flag, IANA timezone ID, and calculated signs.

ALTER TABLE "public"."kundli_leads"
  ADD COLUMN IF NOT EXISTS "time_unknown" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "timezone_id" TEXT,
  ADD COLUMN IF NOT EXISTS "source" TEXT NOT NULL DEFAULT 'KUNDLI',
  ADD COLUMN IF NOT EXISTS "sources" TEXT[] NOT NULL DEFAULT ARRAY['KUNDLI']::TEXT[],
  ADD COLUMN IF NOT EXISTS "rashi" TEXT,
  ADD COLUMN IF NOT EXISTS "nakshatra" TEXT,
  ADD COLUMN IF NOT EXISTS "lagna" TEXT,
  ADD COLUMN IF NOT EXISTS "western_sun_sign" TEXT,
  ADD COLUMN IF NOT EXISTS "tool_history" JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS "kundli_leads_source_idx" ON "public"."kundli_leads"("source");
