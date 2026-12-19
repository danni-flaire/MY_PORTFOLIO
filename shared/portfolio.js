// Shared vocabulary for the portfolio. Used by the public site, the admin
// dashboard, the API validators and the SEO/sitemap helpers so a value written
// in one place has the same meaning everywhere.

export const PROJECT_CATEGORIES = [
  "Machine Learning",
  "Data Science",
  "Applied AI",
  "LLM Engineering",
  "Backend Engineering",
];

export const DEFAULT_PROJECT_CATEGORY = "Applied AI";

export const DIAGRAM_TYPES = [
  { value: "", label: "None" },
  { value: "extraction", label: "Extraction pipeline (LLM JSON)" },
  { value: "rag", label: "RAG pipeline (retrieval-augmented generation)" },
  { value: "ml", label: "ML pipeline (training → inference)" },
  { value: "analysis", label: "Analysis notebook" },
];

export const STACK_PROFICIENCY = [
  "Learning",
  "Practicing",
  "Working knowledge",
  "Project experience",
];

export const CASE_STUDY_SECTIONS = [
  { key: "caseProblem", heading: "Problem", label: "Problem" },
  { key: "caseObjective", heading: "Objective", label: "Objective" },
  {
    key: "caseApproach",
    heading: "Technical Approach",
    label: "Technical approach",
  },
  {
    key: "caseImplementation",
    heading: "Implementation",
    label: "Implementation",
  },
  { key: "caseChallenges", heading: "Challenges", label: "Challenges" },
  { key: "caseResults", heading: "Results", label: "Results" },
  { key: "caseLimitations", heading: "Limitations", label: "Limitations" },
  {
    key: "caseFuture",
    heading: "Future Improvements",
    label: "Future improvements",
  },
];

// A clearly marked placeholder the owner is expected to replace. Any text that
// starts with "[Content to complete" is rendered as an open placeholder in the
// public case study instead of as a finished claim.
export const PLACEHOLDER_PATTERN = /^\[Content to complete/i;
export const PLACEHOLDER_OCCURRENCE = /\[Content to complete[^\]]*\]/i;

export function isPlaceholder(text) {
  return PLACEHOLDER_PATTERN.test(String(text || "").trim());
}

export function hasPlaceholder(text) {
  return PLACEHOLDER_OCCURRENCE.test(String(text || ""));
}

export function normalizeCategory(value) {
  const clean = String(value || "").trim();
  if (!clean) return "";
  const match = PROJECT_CATEGORIES.find(
    (category) => category.toLowerCase() === clean.toLowerCase(),
  );
  return match || clean;
}

export function categoryFor(project) {
  return normalizeCategory(project?.category) || DEFAULT_PROJECT_CATEGORY;
}

export function normalizeProficiency(value) {
  const clean = String(value || "").trim();
  if (!clean) return "";
  const match = STACK_PROFICIENCY.find(
    (level) => level.toLowerCase() === clean.toLowerCase(),
  );
  return match || clean;
}

export function stackId(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
