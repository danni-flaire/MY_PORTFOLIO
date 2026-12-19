CREATE TYPE "WritingType" AS ENUM ('BLOG', 'ESSAY');
CREATE TYPE "WritingStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED');

CREATE TABLE "WritingPost" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "WritingType" NOT NULL DEFAULT 'BLOG',
    "excerpt" TEXT NOT NULL DEFAULT '',
    "body" TEXT NOT NULL,
    "status" "WritingStatus" NOT NULL DEFAULT 'DRAFT',
    "scheduledAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WritingPost_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WritingPost_slug_key" ON "WritingPost"("slug");
CREATE INDEX "WritingPost_status_scheduledAt_idx" ON "WritingPost"("status", "scheduledAt");
CREATE INDEX "WritingPost_type_status_idx" ON "WritingPost"("type", "status");
CREATE INDEX "WritingPost_publishedAt_idx" ON "WritingPost"("publishedAt");
