CREATE TABLE "Metric" (
  "id" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "value" DOUBLE PRECISION NOT NULL,
  "prefix" TEXT NOT NULL DEFAULT '',
  "suffix" TEXT NOT NULL DEFAULT '',
  "description" TEXT NOT NULL DEFAULT '',
  "displayFormat" TEXT NOT NULL DEFAULT 'number',
  "decimalPlaces" INTEGER NOT NULL DEFAULT 0,
  "animationDuration" INTEGER NOT NULL DEFAULT 1400,
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "displayOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Metric_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Metric_isActive_displayOrder_idx" ON "Metric"("isActive", "displayOrder");

CREATE TABLE "MarqueeItem" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "logoType" TEXT NOT NULL DEFAULT 'text',
  "logoUrl" TEXT NOT NULL DEFAULT '',
  "svgContent" TEXT NOT NULL DEFAULT '',
  "destinationUrl" TEXT NOT NULL DEFAULT '',
  "altText" TEXT NOT NULL DEFAULT '',
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "displayOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MarqueeItem_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "MarqueeItem_isActive_displayOrder_idx" ON "MarqueeItem"("isActive", "displayOrder");
