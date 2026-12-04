-- ============================================================================
-- Migration: Schools Drill-Down, Editable Sports, Separate Men/Women Standings,
-- Team & Individual Results, Gender/Category Constraints, and SQL Views.
-- Target: PostgreSQL (Supabase) / Prisma Schema
-- ============================================================================

-- 1. Extend School table
ALTER TABLE "School"
  ADD COLUMN IF NOT EXISTS "short" TEXT;

-- 2. Extend Sport table (admin-editable sports catalog)
ALTER TABLE "Sport"
  ADD COLUMN IF NOT EXISTS "slug" TEXT,
  ADD COLUMN IF NOT EXISTS "description" TEXT,
  ADD COLUMN IF NOT EXISTS "isTeamSport" BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS "displayOrder" INTEGER NOT NULL DEFAULT 0;

UPDATE "Sport" SET "slug" = LOWER(REGEXP_REPLACE("name", '[^a-zA-Z0-9]+', '-', 'g')) WHERE "slug" IS NULL;
ALTER TABLE "Sport" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "Sport_slug_key" ON "Sport"("slug");
CREATE INDEX IF NOT EXISTS "Sport_isActive_idx" ON "Sport"("isActive");

-- 3. Enforce strict gender on Student ('MALE' or 'FEMALE')
UPDATE "Student" SET "gender" = 'MALE' WHERE "gender" IS NULL OR "gender" NOT IN ('MALE', 'FEMALE');
ALTER TABLE "Student" ALTER COLUMN "gender" SET NOT NULL;
ALTER TABLE "Student" ALTER COLUMN "gender" SET DEFAULT 'MALE';
ALTER TABLE "Student" DROP CONSTRAINT IF EXISTS "Student_gender_check";
ALTER TABLE "Student" ADD CONSTRAINT "Student_gender_check" CHECK ("gender" IN ('MALE', 'FEMALE'));

-- 4. Extend Event table with strict category ('MEN' | 'WOMEN'), type ('INDIVIDUAL' | 'TEAM'), status
ALTER TABLE "Event"
  ADD COLUMN IF NOT EXISTS "slug" TEXT,
  ADD COLUMN IF NOT EXISTS "parentEventId" TEXT,
  ADD COLUMN IF NOT EXISTS "eventType" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
  ADD COLUMN IF NOT EXISTS "summary" TEXT;

UPDATE "Event" SET "category" = 'MEN' WHERE "category" IS NULL OR "category" NOT IN ('MEN', 'WOMEN');
ALTER TABLE "Event" ALTER COLUMN "category" SET NOT NULL;
ALTER TABLE "Event" ALTER COLUMN "category" SET DEFAULT 'MEN';
ALTER TABLE "Event" DROP CONSTRAINT IF EXISTS "Event_category_check";
ALTER TABLE "Event" ADD CONSTRAINT "Event_category_check" CHECK ("category" IN ('MEN', 'WOMEN'));

ALTER TABLE "Event" DROP CONSTRAINT IF EXISTS "Event_eventType_check";
ALTER TABLE "Event" ADD CONSTRAINT "Event_eventType_check" CHECK ("eventType" IN ('INDIVIDUAL', 'TEAM'));

UPDATE "Event" SET "status" = 'COMPLETED' WHERE "status" IN ('ENDED', 'ARCHIVED');
UPDATE "Event" SET "status" = 'ONGOING' WHERE "status" IN ('LIVE', 'PAUSED');
UPDATE "Event" SET "status" = 'SCHEDULED' WHERE "status" NOT IN ('SCHEDULED', 'ONGOING', 'COMPLETED');
ALTER TABLE "Event" DROP CONSTRAINT IF EXISTS "Event_status_check";
ALTER TABLE "Event" ADD CONSTRAINT "Event_status_check" CHECK ("status" IN ('SCHEDULED', 'ONGOING', 'COMPLETED'));

CREATE UNIQUE INDEX IF NOT EXISTS "Event_slug_key" ON "Event"("slug");
CREATE INDEX IF NOT EXISTS "Event_category_idx" ON "Event"("category");

-- 5. Create Team table for Team events (1 medal per team in school tally)
CREATE TABLE IF NOT EXISTS "Team" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "schoolId" TEXT NOT NULL,
  "category" TEXT NOT NULL CHECK ("category" IN ('MEN', 'WOMEN')),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Team_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Team_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Team_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "Team_eventId_name_key" ON "Team"("eventId", "name");
CREATE INDEX IF NOT EXISTS "Team_eventId_idx" ON "Team"("eventId");
CREATE INDEX IF NOT EXISTS "Team_schoolId_idx" ON "Team"("schoolId");

-- 6. Extend EventParticipant with teamId & unique (studentId, eventId)
ALTER TABLE "EventParticipant"
  ADD COLUMN IF NOT EXISTS "teamId" TEXT;
ALTER TABLE "EventParticipant" DROP CONSTRAINT IF EXISTS "EventParticipant_teamId_fkey";
ALTER TABLE "EventParticipant" ADD CONSTRAINT "EventParticipant_teamId_fkey"
  FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX IF NOT EXISTS "EventParticipant_studentId_eventId_key" ON "EventParticipant"("studentId", "eventId");

-- 7. Create Result table (single normalized source of Gold/Silver/Bronze + 4th)
CREATE TABLE IF NOT EXISTS "Result" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "position" INTEGER NOT NULL CHECK ("position" >= 1 AND "position" <= 4),
  "medal" TEXT NOT NULL CHECK ("medal" IN ('GOLD', 'SILVER', 'BRONZE', 'NONE')),
  "studentId" TEXT,
  "teamId" TEXT,
  "schoolId" TEXT,
  "points" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "note" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Result_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Result_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Result_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Result_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Result_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Result_participant_or_team_check" CHECK ("studentId" IS NOT NULL OR "teamId" IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS "Result_eventId_idx" ON "Result"("eventId");
CREATE INDEX IF NOT EXISTS "Result_studentId_idx" ON "Result"("studentId");
CREATE INDEX IF NOT EXISTS "Result_teamId_idx" ON "Result"("teamId");
CREATE INDEX IF NOT EXISTS "Result_schoolId_idx" ON "Result"("schoolId");
CREATE UNIQUE INDEX IF NOT EXISTS "Result_eventId_studentId_unique" ON "Result"("eventId", "studentId") WHERE "studentId" IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "Result_eventId_teamId_unique" ON "Result"("eventId", "teamId") WHERE "teamId" IS NOT NULL;

-- 8. Trigger: Validate student gender matches event category on EventParticipant insert/update
CREATE OR REPLACE FUNCTION fn_validate_participant_gender_category()
RETURNS TRIGGER AS $$
DECLARE
  v_gender TEXT;
  v_category TEXT;
BEGIN
  SELECT "gender" INTO v_gender FROM "Student" WHERE "id" = NEW."studentId";
  SELECT "category" INTO v_category FROM "Event" WHERE "id" = NEW."eventId";

  IF v_gender IS NULL OR v_category IS NULL THEN
    RAISE EXCEPTION 'Invalid studentId (%) or eventId (%)', NEW."studentId", NEW."eventId";
  END IF;

  IF (v_category = 'MEN' AND v_gender <> 'MALE') OR (v_category = 'WOMEN' AND v_gender <> 'FEMALE') THEN
    RAISE EXCEPTION 'Category mismatch: student gender (%) cannot enter % event (%)', v_gender, v_category, NEW."eventId";
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_participant_gender_category ON "EventParticipant";
CREATE TRIGGER trg_validate_participant_gender_category
  BEFORE INSERT OR UPDATE ON "EventParticipant"
  FOR EACH ROW EXECUTE FUNCTION fn_validate_participant_gender_category();

-- 9. Trigger: Enforce medal consistency with position (1=GOLD, 2=SILVER, 3=BRONZE, 4=NONE)
CREATE OR REPLACE FUNCTION fn_sync_result_medal()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW."position" = 1 THEN NEW."medal" := 'GOLD';
  ELSIF NEW."position" = 2 THEN NEW."medal" := 'SILVER';
  ELSIF NEW."position" = 3 THEN NEW."medal" := 'BRONZE';
  ELSE NEW."medal" := 'NONE';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_result_medal ON "Result";
CREATE TRIGGER trg_sync_result_medal
  BEFORE INSERT OR UPDATE ON "Result"
  FOR EACH ROW EXECUTE FUNCTION fn_sync_result_medal();

-- 10. Computed SQL Views (Never store editable summary duplicates; always derived!)

-- 10A. School Medal Summary (Men & Women separate; 1 medal per Team win, 1 per Individual win)
CREATE OR REPLACE VIEW v_school_medal_summary AS
SELECT
  sc."id" AS "schoolId",
  sc."code" AS "schoolCode",
  sc."name" AS "schoolName",
  e."category" AS "category",
  COUNT(*) FILTER (WHERE r."medal" = 'GOLD')::INT AS "gold",
  COUNT(*) FILTER (WHERE r."medal" = 'SILVER')::INT AS "silver",
  COUNT(*) FILTER (WHERE r."medal" = 'BRONZE')::INT AS "bronze",
  COALESCE(SUM(r."points"), 0)::DOUBLE PRECISION AS "resultPoints"
FROM "School" sc
LEFT JOIN "Result" r ON r."schoolId" = sc."id"
LEFT JOIN "Event" e ON e."id" = r."eventId"
WHERE e."category" IN ('MEN', 'WOMEN')
GROUP BY sc."id", sc."code", sc."name", e."category";

-- 10B. Independent Men's Standings View (Gold -> Silver -> Bronze -> Points)
CREATE OR REPLACE VIEW v_mens_standings AS
SELECT
  st."id" AS "studentId",
  st."rollNumber",
  st."name",
  st."className",
  sc."code" AS "schoolCode",
  sc."name" AS "schoolName",
  COUNT(*) FILTER (WHERE r."medal" = 'GOLD')::INT AS "gold",
  COUNT(*) FILTER (WHERE r."medal" = 'SILVER')::INT AS "silver",
  COUNT(*) FILTER (WHERE r."medal" = 'BRONZE')::INT AS "bronze",
  COUNT(DISTINCT ep."eventId")::INT AS "eventsCount",
  COALESCE(SUM(ep."points"), 0)::DOUBLE PRECISION AS "totalPoints",
  DENSE_RANK() OVER (
    ORDER BY
      COUNT(*) FILTER (WHERE r."medal" = 'GOLD') DESC,
      COUNT(*) FILTER (WHERE r."medal" = 'SILVER') DESC,
      COUNT(*) FILTER (WHERE r."medal" = 'BRONZE') DESC,
      COALESCE(SUM(ep."points"), 0) DESC,
      st."name" ASC
  ) AS "rank"
FROM "Student" st
LEFT JOIN "School" sc ON sc."id" = st."schoolId"
LEFT JOIN "EventParticipant" ep ON ep."studentId" = st."id"
LEFT JOIN "Event" e ON e."id" = ep."eventId" AND e."category" = 'MEN'
LEFT JOIN "Result" r ON r."eventId" = e."id" AND r."studentId" = st."id"
WHERE st."gender" = 'MALE'
GROUP BY st."id", st."rollNumber", st."name", st."className", sc."code", sc."name";

-- 10C. Independent Women's Standings View (Gold -> Silver -> Bronze -> Points)
CREATE OR REPLACE VIEW v_womens_standings AS
SELECT
  st."id" AS "studentId",
  st."rollNumber",
  st."name",
  st."className",
  sc."code" AS "schoolCode",
  sc."name" AS "schoolName",
  COUNT(*) FILTER (WHERE r."medal" = 'GOLD')::INT AS "gold",
  COUNT(*) FILTER (WHERE r."medal" = 'SILVER')::INT AS "silver",
  COUNT(*) FILTER (WHERE r."medal" = 'BRONZE')::INT AS "bronze",
  COUNT(DISTINCT ep."eventId")::INT AS "eventsCount",
  COALESCE(SUM(ep."points"), 0)::DOUBLE PRECISION AS "totalPoints",
  DENSE_RANK() OVER (
    ORDER BY
      COUNT(*) FILTER (WHERE r."medal" = 'GOLD') DESC,
      COUNT(*) FILTER (WHERE r."medal" = 'SILVER') DESC,
      COUNT(*) FILTER (WHERE r."medal" = 'BRONZE') DESC,
      COALESCE(SUM(ep."points"), 0) DESC,
      st."name" ASC
  ) AS "rank"
FROM "Student" st
LEFT JOIN "School" sc ON sc."id" = st."schoolId"
LEFT JOIN "EventParticipant" ep ON ep."studentId" = st."id"
LEFT JOIN "Event" e ON e."id" = ep."eventId" AND e."category" = 'WOMEN'
LEFT JOIN "Result" r ON r."eventId" = e."id" AND r."studentId" = st."id"
WHERE st."gender" = 'FEMALE'
GROUP BY st."id", st."rollNumber", st."name", st."className", sc."code", sc."name";

-- 10D. School Participation Report View (Distinct Active vs Inactive students)
CREATE OR REPLACE VIEW v_school_participation_report AS
SELECT
  sc."id" AS "schoolId",
  sc."code" AS "schoolCode",
  sc."name" AS "schoolName",
  COUNT(DISTINCT st."id")::INT AS "totalRegistered",
  COUNT(DISTINCT CASE WHEN ep."eventId" IS NOT NULL THEN st."id" END)::INT AS "activeCount",
  (COUNT(DISTINCT st."id") - COUNT(DISTINCT CASE WHEN ep."eventId" IS NOT NULL THEN st."id" END))::INT AS "inactiveCount",
  ROUND(
    (COUNT(DISTINCT CASE WHEN ep."eventId" IS NOT NULL THEN st."id" END)::NUMERIC / NULLIF(COUNT(DISTINCT st."id"), 0)) * 100,
    2
  ) AS "participationPct"
FROM "School" sc
LEFT JOIN "Student" st ON st."schoolId" = sc."id"
LEFT JOIN "EventParticipant" ep ON ep."studentId" = st."id"
GROUP BY sc."id", sc."code", sc."name";
