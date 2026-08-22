-- ============================================
-- GlobeTrotter Database Schema
-- PostgreSQL - Complete Setup
-- ============================================

-- ============================================
-- 1. ENUMS
-- ============================================

CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "TripVisibility" AS ENUM ('PRIVATE', 'PUBLIC');
CREATE TYPE "TripStatus" AS ENUM ('DRAFT', 'PLANNED', 'ACTIVE', 'COMPLETED');
CREATE TYPE "ActivityCategory" AS ENUM ('SIGHTSEEING', 'FOOD', 'ADVENTURE', 'CULTURE', 'NIGHTLIFE', 'SHOPPING', 'CUSTOM');
CREATE TYPE "ExpenseCategory" AS ENUM ('TRANSPORT', 'STAY', 'FOOD', 'ACTIVITY', 'OTHER');
CREATE TYPE "SharePermission" AS ENUM ('VIEW', 'EDIT');


-- ============================================
-- 2. TABLES
-- ============================================

-- ---- User ----
CREATE TABLE "User" (
    "id"            UUID         NOT NULL DEFAULT gen_random_uuid(),
    "email"         VARCHAR(255) NOT NULL,
    "passwordHash"  VARCHAR(255)  NOT NULL,
    "firstName"     VARCHAR(50)  NOT NULL,
    "lastName"      VARCHAR(50)  NOT NULL,
    "avatarUrl"     VARCHAR(500),
    "role"          "Role"       NOT NULL DEFAULT 'USER',
    "createdAt"     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"     TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User" ("email");


-- ---- Place (Google Maps Cache) ----
CREATE TABLE "Place" (
    "id"                UUID             NOT NULL DEFAULT gen_random_uuid(),
    -- Third-party ID from Google Maps: length not guaranteed by the API, so TEXT
    "googlePlaceId"     TEXT             NOT NULL,
    "name"              VARCHAR(200)     NOT NULL,
    "formattedAddress"  VARCHAR(300),
    "city"              VARCHAR(50),
    "country"           VARCHAR(50),
    "latitude"          DOUBLE PRECISION NOT NULL,
    "longitude"         DOUBLE PRECISION NOT NULL,
    "photoRef"          TEXT,
    "types"             VARCHAR(30)[]    NOT NULL DEFAULT '{}',
    "rating"            DOUBLE PRECISION,
    "priceLevel"        INTEGER,
    "cachedAt"          TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "Place_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Place_googlePlaceId_key" ON "Place" ("googlePlaceId");
CREATE INDEX "Place_city_idx" ON "Place" ("city");
CREATE INDEX "Place_country_idx" ON "Place" ("country");


-- ---- Trip ----
CREATE TABLE "Trip" (
    "id"             UUID              NOT NULL DEFAULT gen_random_uuid(),
    "userId"         UUID              NOT NULL,
    "title"          VARCHAR(50)       NOT NULL,
    "description"    VARCHAR,
    "coverImageUrl"  TEXT,
    "startDate"      TIMESTAMPTZ       NOT NULL,
    "endDate"        TIMESTAMPTZ       NOT NULL,
    "totalBudget"    DOUBLE PRECISION,
    "currency"       VARCHAR(3)        NOT NULL DEFAULT 'INR',
    "visibility"     "TripVisibility"  NOT NULL DEFAULT 'PRIVATE',
    "shareSlug"      VARCHAR(50)       NOT NULL,
    "status"         "TripStatus"      NOT NULL DEFAULT 'DRAFT',
    "createdAt"      TIMESTAMPTZ       NOT NULL DEFAULT now(),
    "updatedAt"      TIMESTAMPTZ       NOT NULL DEFAULT now(),

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Trip_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User" ("id") ON DELETE CASCADE
);

CREATE UNIQUE INDEX "Trip_shareSlug_key" ON "Trip" ("shareSlug");
CREATE INDEX "Trip_userId_idx" ON "Trip" ("userId");
CREATE INDEX "Trip_visibility_idx" ON "Trip" ("visibility");


-- ---- Stop ----
CREATE TABLE "Stop" (
    "id"             UUID         NOT NULL DEFAULT gen_random_uuid(),
    "tripId"         UUID         NOT NULL,
    "placeId"        UUID         NOT NULL,
    "arrivalDate"    TIMESTAMPTZ  NOT NULL,
    "departureDate"  TIMESTAMPTZ  NOT NULL,
    "sortOrder"      INTEGER      NOT NULL,
    "notes"          VARCHAR,
    "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "Stop_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Stop_tripId_fkey" FOREIGN KEY ("tripId")
        REFERENCES "Trip" ("id") ON DELETE CASCADE,
    CONSTRAINT "Stop_placeId_fkey" FOREIGN KEY ("placeId")
        REFERENCES "Place" ("id"),
    CONSTRAINT "Stop_dates_check" CHECK ("departureDate" >= "arrivalDate")
);

CREATE INDEX "Stop_tripId_idx" ON "Stop" ("tripId");


-- ---- StopActivity ----
CREATE TABLE "StopActivity" (
    "id"             UUID               NOT NULL DEFAULT gen_random_uuid(),
    "stopId"         UUID               NOT NULL,
    "placeId"        UUID,
    "name"           VARCHAR(50)        NOT NULL,
    "category"       "ActivityCategory" NOT NULL DEFAULT 'CUSTOM',
    "description"    VARCHAR,
    "scheduledDate"  TIMESTAMPTZ        NOT NULL,
    "startTime"      VARCHAR(5),
    "endTime"        VARCHAR(5),
    "estimatedCost"  DOUBLE PRECISION   NOT NULL DEFAULT 0,
    "notes"          VARCHAR,

    CONSTRAINT "StopActivity_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "StopActivity_stopId_fkey" FOREIGN KEY ("stopId")
        REFERENCES "Stop" ("id") ON DELETE CASCADE,
    CONSTRAINT "StopActivity_placeId_fkey" FOREIGN KEY ("placeId")
        REFERENCES "Place" ("id"),
    CONSTRAINT "StopActivity_cost_check" CHECK ("estimatedCost" >= 0)
);

CREATE INDEX "StopActivity_stopId_idx" ON "StopActivity" ("stopId");
CREATE INDEX "StopActivity_scheduledDate_idx" ON "StopActivity" ("scheduledDate");


-- ---- Expense ----
CREATE TABLE "Expense" (
    "id"           UUID              NOT NULL DEFAULT gen_random_uuid(),
    "tripId"       UUID              NOT NULL,
    "stopId"       UUID,
    "category"     "ExpenseCategory" NOT NULL,
    "description"  VARCHAR           NOT NULL,
    "amount"       DOUBLE PRECISION  NOT NULL,
    "currency"     VARCHAR(3)        NOT NULL DEFAULT 'USD',
    "date"         TIMESTAMPTZ       NOT NULL,
    "createdAt"    TIMESTAMPTZ       NOT NULL DEFAULT now(),
    "updatedAt"    TIMESTAMPTZ       NOT NULL DEFAULT now(),

    CONSTRAINT "Expense_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Expense_tripId_fkey" FOREIGN KEY ("tripId")
        REFERENCES "Trip" ("id") ON DELETE CASCADE,
    CONSTRAINT "Expense_stopId_fkey" FOREIGN KEY ("stopId")
        REFERENCES "Stop" ("id") ON DELETE SET NULL,
    CONSTRAINT "Expense_amount_check" CHECK ("amount" >= 0)
);

CREATE INDEX "Expense_tripId_idx" ON "Expense" ("tripId");
CREATE INDEX "Expense_category_idx" ON "Expense" ("category");


-- ---- TripShare ----
CREATE TABLE "TripShare" (
    "id"                UUID              NOT NULL DEFAULT gen_random_uuid(),
    "tripId"            UUID              NOT NULL,
    "sharedWithUserId"  UUID              NOT NULL,
    "permission"        "SharePermission" NOT NULL DEFAULT 'VIEW',
    "createdAt"         TIMESTAMPTZ       NOT NULL DEFAULT now(),

    CONSTRAINT "TripShare_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "TripShare_tripId_fkey" FOREIGN KEY ("tripId")
        REFERENCES "Trip" ("id") ON DELETE CASCADE,
    CONSTRAINT "TripShare_sharedWithUserId_fkey" FOREIGN KEY ("sharedWithUserId")
        REFERENCES "User" ("id") ON DELETE CASCADE
);

CREATE UNIQUE INDEX "TripShare_tripId_sharedWithUserId_key"
    ON "TripShare" ("tripId", "sharedWithUserId");


-- ---- SavedPlace ----
CREATE TABLE "SavedPlace" (
    "id"        UUID         NOT NULL DEFAULT gen_random_uuid(),
    "userId"    UUID         NOT NULL,
    "placeId"   UUID         NOT NULL,
    "createdAt" TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT "SavedPlace_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SavedPlace_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User" ("id") ON DELETE CASCADE,
    CONSTRAINT "SavedPlace_placeId_fkey" FOREIGN KEY ("placeId")
        REFERENCES "Place" ("id")
);

CREATE UNIQUE INDEX "SavedPlace_userId_placeId_key"
    ON "SavedPlace" ("userId", "placeId");


-- ============================================
-- 3. updatedAt TRIGGER (auto-update on row change)
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "User_updatedAt"
    BEFORE UPDATE ON "User"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER "Trip_updatedAt"
    BEFORE UPDATE ON "Trip"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER "Stop_updatedAt"
    BEFORE UPDATE ON "Stop"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER "Expense_updatedAt"
    BEFORE UPDATE ON "Expense"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================
-- 4. RBAC — Seed default admin user
--    Password: "Admin@123" (bcrypt hash below)
-- ============================================

INSERT INTO "User" ("id", "email", "passwordHash", "firstName", "lastName", "role")
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@globetrotter.com',
    '$2b$12$LJ3m4ys3Lk0TSwHkrxNGOeQHx4RMEj8K1nF6G0OaYxRqZbXjKmWXe',
    'Admin',
    'User',
    'ADMIN'
);
