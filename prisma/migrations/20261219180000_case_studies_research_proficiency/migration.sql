-- Case-study fields for projects
ALTER TABLE "Project"
  ADD COLUMN "category" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "diagramType" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseProblem" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseObjective" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseApproach" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseImplementation" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseChallenges" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseResults" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseLimitations" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "caseFuture" TEXT NOT NULL DEFAULT '';

CREATE INDEX "Project_published_category_idx" ON "Project"("published", "category");

-- Proficiency description for stack entries (learning / practicing / working knowledge / project experience)
ALTER TABLE "Tool"
  ADD COLUMN "proficiency" TEXT NOT NULL DEFAULT '';

-- Research archive
CREATE TABLE "Research" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "question" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "dataset" TEXT NOT NULL DEFAULT '',
    "methodology" TEXT NOT NULL DEFAULT '',
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "findings" JSONB NOT NULL DEFAULT '[]',
    "notebookUrl" TEXT NOT NULL DEFAULT '',
    "repositoryUrl" TEXT NOT NULL DEFAULT '',
    "publicationDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'Exploratory analysis',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Research_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Research_slug_key" ON "Research"("slug");
CREATE INDEX "Research_published_publicationDate_idx" ON "Research"("published", "publicationDate");

-- Preserve existing case-study prose: map legacy "## Heading\nBody" sections into columns.
UPDATE "Project" SET
  "caseProblem" = COALESCE(NULLIF(substring("detailedDescription" from '## Problem\s*\n([\s\S]*?)(?:\n## |$)'), ''), ''),
  "caseObjective" = COALESCE(NULLIF(substring("detailedDescription" from '## Objective\s*\n([\s\S]*?)(?:\n## |$)'), ''), ''),
  "caseApproach" = COALESCE(NULLIF(substring("detailedDescription" from '## Technical Approach\s*\n([\s\S]*?)(?:\n## |$)'), ''), ''),
  "caseImplementation" = COALESCE(NULLIF(substring("detailedDescription" from '## Implementation\s*\n([\s\S]*?)(?:\n## |$)'), ''), ''),
  "caseChallenges" = COALESCE(NULLIF(substring("detailedDescription" from '## Challenges\s*\n([\s\S]*?)(?:\n## |$)'), ''), ''),
  "caseResults" = COALESCE(NULLIF(substring("detailedDescription" from '## Results\s*\n([\s\S]*?)(?:\n## |$)'), ''), ''),
  "caseLimitations" = COALESCE(NULLIF(substring("detailedDescription" from '## Limitations\s*\n([\s\S]*?)(?:\n## |$)'), ''), ''),
  "caseFuture" = COALESCE(NULLIF(substring("detailedDescription" from '## Future Improvements\s*\n([\s\S]*?)(?:\n## |$)'), ''), '');

UPDATE "Project" SET "category" = 'Applied AI' WHERE "slug" = 'meeting-action-summarizer' AND "category" = '';
UPDATE "Project" SET "category" = 'LLM Engineering' WHERE "slug" = 'sift' AND "category" = '';
UPDATE "Project" SET "category" = 'Data Science' WHERE "slug" = 'titanic-analysis' AND "category" = '';
