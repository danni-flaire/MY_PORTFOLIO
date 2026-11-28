-- AlterTable Profile
ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "currentCompany" TEXT NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS "currentCompanyRole" TEXT NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS "currentCompanyUrl" TEXT NOT NULL DEFAULT '';

-- CreateTable Experience
CREATE TABLE IF NOT EXISTS "Experience" (
    "id" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "location" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL,
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "current" BOOLEAN NOT NULL DEFAULT false,
    "websiteUrl" TEXT NOT NULL DEFAULT '',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Experience_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Experience_displayOrder_idx" ON "Experience"("displayOrder");
