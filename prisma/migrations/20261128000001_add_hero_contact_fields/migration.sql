-- AlterTable Profile: Add hero page configurable fields
ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "heroName" TEXT NOT NULL DEFAULT 'Danni Flaire',
ADD COLUMN IF NOT EXISTS "heroTitle" TEXT NOT NULL DEFAULT 'Software Engineer · AI Engineer',
ADD COLUMN IF NOT EXISTS "heroSummary" TEXT NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS "focusPills" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN IF NOT EXISTS "heroButton1Label" TEXT NOT NULL DEFAULT 'Explore Projects',
ADD COLUMN IF NOT EXISTS "heroButton1Url" TEXT NOT NULL DEFAULT '/projects',
ADD COLUMN IF NOT EXISTS "heroButton2Label" TEXT NOT NULL DEFAULT 'Get in Touch',
ADD COLUMN IF NOT EXISTS "heroButton2Url" TEXT NOT NULL DEFAULT '/contact',
ADD COLUMN IF NOT EXISTS "heroButton3Label" TEXT NOT NULL DEFAULT 'GitHub',
ADD COLUMN IF NOT EXISTS "heroButton3Url" TEXT NOT NULL DEFAULT 'https://github.com/danni-flaire',
ADD COLUMN IF NOT EXISTS "heroImage1" TEXT NOT NULL DEFAULT '',
ADD COLUMN IF NOT EXISTS "heroImage2" TEXT NOT NULL DEFAULT '';

-- AlterTable Profile: Add contact page configurable fields
ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "contactTitle" TEXT NOT NULL DEFAULT 'Let''s build something extraordinary.',
ADD COLUMN IF NOT EXISTS "contactSubtitle" TEXT NOT NULL DEFAULT '';