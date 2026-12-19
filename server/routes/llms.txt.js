import { publicData } from "../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const { profile, origin, projects, research, writing, tools } = await publicData();
  const lines = [
    `# ${profile.displayName || "Danni Flaire"}`,
    "",
    `> ${profile.professionalTitle || "AI/ML Engineer · Software Engineer"}`,
    "",
    profile.shortBio || "",
    "",
    "## Identity",
    "",
    `- Name: ${profile.displayName || "Danni Flaire"}`,
    "- Professional name: Akinlabi Daniel",
    `- Primary role: AI/ML Engineer`,
    `- Secondary role: Software Engineer`,
    ...(profile.availabilityLabel ? [`- Availability: ${profile.availabilityLabel}`] : []),
    ...(profile.email ? [`- Email: ${profile.email}`] : []),
    ...(profile.githubUrl ? [`- GitHub: ${profile.githubUrl}`] : []),
    ...(profile.linkedinUrl ? [`- LinkedIn: ${profile.linkedinUrl}`] : []),
    `- Website: ${origin}`,
    "",
    "## About",
    "",
    profile.about || "",
    "",
    "## Engineering Interests",
    "",
    ...(profile.focusPills || [
      "Machine Learning",
      "Applied AI",
      "LLM Engineering",
      "Retrieval-Augmented Generation",
      "Data Science",
      "Backend Engineering",
    ]).map((item) => `- ${item}`),
    "",
    ...(tools?.length
      ? [
          "## Technical Stack",
          "",
          ...tools.map(
            (tool) =>
              `- ${tool.name}${tool.category ? ` (${tool.category})` : ""}${tool.proficiency ? ` — ${tool.proficiency}` : ""}`,
          ),
          "",
        ]
      : []),
    "## Projects",
    "",
    ...projects.map(
      (project) =>
        `- [${project.name}](${origin}/projects/${project.slug})${project.category ? ` [${project.category}]` : ""}: ${project.shortDescription}\n  Status: ${project.status || "listed"}\n  Technologies: ${(project.technologies || []).join(", ")}\n  Source: ${project.githubUrl || "not listed"}\n  Live demo: ${project.liveUrl || "not listed"}`,
    ),
    "",
    ...(research?.length
      ? [
          "## Research Archive",
          "",
          ...research.map(
            (entry) =>
              `- [${entry.title}](${origin}/research/${entry.slug}): ${entry.researchQuestion || entry.question || entry.description}`,
          ),
          "",
        ]
      : []),
    ...(writing?.length
      ? [
          "## Writing",
          "",
          ...writing.map(
            (post) =>
              `- [${post.title}](${origin}/writing/${post.slug}) (${post.type === "ESSAY" ? "Essay" : "Blog"}): ${post.excerpt || "Published writing."}`,
          ),
          "",
        ]
      : []),
    "## Canonical Pages",
    "",
    `- [Home](${origin}/)`,
    `- [Projects](${origin}/projects)`,
    `- [Research](${origin}/research)`,
    `- [Writing](${origin}/writing)`,
    `- [Stack](${origin}/tools)`,
    `- [About](${origin}/about)`,
    `- [Contact](${origin}/contact)`,
    "",
    "## Machine-Readable Context & Crawl Guidance",
    "",
    "All public portfolio content is indexed in the sitemap. Administrative and API routes (/admin, /api) are excluded from crawling.",
    `- [Full LLM Context](${origin}/llms-full.txt)`,
    `- [Sitemap](${origin}/sitemap.xml)`,
    `- [Robots](${origin}/robots.txt)`,
  ];

  setHeader(event, "content-type", "text/plain; charset=utf-8");
  return `${lines.join("\n")}\n`;
});
