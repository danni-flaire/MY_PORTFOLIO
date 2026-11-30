ALTER TABLE "Metric" ADD COLUMN "category" TEXT NOT NULL DEFAULT '';
ALTER TABLE "MarqueeItem" ADD COLUMN "category" TEXT NOT NULL DEFAULT '';

CREATE TABLE "SectionSettings" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "metricsHeading" TEXT NOT NULL DEFAULT 'Engineering by the numbers.',
  "metricsKicker" TEXT NOT NULL DEFAULT 'Quantified Output',
  "marqueeHeading" TEXT NOT NULL DEFAULT 'Built & Shipped:',
  "marqueeKicker" TEXT NOT NULL DEFAULT 'Ecosystem & Production',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SectionSettings_pkey" PRIMARY KEY ("id")
);
