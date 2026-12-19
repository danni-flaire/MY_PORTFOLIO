import { publicData } from "../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const { profile, origin, projects, research, writing } = await publicData();
  const sections = projects.map((project) => [
    `## ${project.name}`,
    "",
    project.shortDescription,
    "",
    project.detailedDescription,
    "",
    `Technologies: ${(project.technologies || []).join(", ")}`,
    `Case study: ${origin}/projects/${project.slug}`,
    project.githubUrl ? `Source: ${project.githubUrl}` : "",
    project.liveUrl ? `Live project: ${project.liveUrl}` : "",
  ].filter(Boolean).join("\n"));
  const writingSections = writing.map((post) => [
    `## ${post.title}`,
    "",
    post.excerpt,
    "",
    `Format: ${post.type === "ESSAY" ? "Essay" : "Blog"}`,
    `Published writing: ${origin}/writing/${post.slug}`,
  ].filter(Boolean).join("\n"));

  const researchSections = (research || []).map((entry) => [
    `## ${entry.title}`,
    "",
    entry.question ? `Research question: ${entry.question}` : "",
    "",
    entry.description,
    "",
    entry.dataset ? `Dataset: ${entry.dataset}` : "",
    entry.methodology ? `Methodology: ${entry.methodology}` : "",
    `Technologies: ${(entry.technologies || []).join(", ")}`,
    `Research note: ${origin}/research/${entry.slug}`,
    entry.notebookUrl ? `Notebook: ${entry.notebookUrl}` : "",
    entry.repositoryUrl ? `Repository: ${entry.repositoryUrl}` : "",
  ].filter(Boolean).join("\n"));
  setHeader(event, "content-type", "text/plain; charset=utf-8");
  return [
    `# ${profile.displayName} — ${profile.professionalTitle}`,
    "",
    profile.shortBio,
    "",
    profile.about,
    "",
    ...sections,
    "",
    ...(researchSections.length ? ["## Research", "", ...researchSections, ""] : []),
    "## Published writing",
    "",
    ...writingSections,
    "",
    `Portfolio: ${origin}`,
  ].join("\n");
});
