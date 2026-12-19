import { publicData } from "../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const { profile, origin, projects, writing } = await publicData();
  const lines = [
    `# ${profile.displayName}`,
    "",
    `> ${profile.professionalTitle}`,
    "",
    profile.shortBio,
    "",
    "## About this portfolio",
    "",
    profile.about,
    "",
    "## Focus",
    "",
    ...(profile.focusPills || []).map((item) => `- ${item}`),
    "",
    "## Selected work",
    "",
    ...projects.map(
      (project) => `- [${project.name}](${origin}/projects/${project.slug}): ${project.shortDescription}\n  Technologies: ${(project.technologies || []).join(", ")}\n  Source: ${project.githubUrl || "not listed"}\n  Live demo: ${project.liveUrl || "not listed"}`,
    ),
    "",
    "## Writing",
    "",
    ...writing.map(
      (post) => `- [${post.title}](${origin}/writing/${post.slug}) (${post.type === "ESSAY" ? "Essay" : "Blog"}): ${post.excerpt || "Published writing."}`,
    ),
    "",
    "## Pages",
    "",
    `- [About](${origin}/about)`,
    `- [Projects](${origin}/projects)`,
    `- [Writing](${origin}/writing)`,
    `- [Tools / stack](${origin}/tools)`,
    `- [Contact](${origin}/contact)`,
    "",
    "## Media and crawl guidance",
    "",
    "Project case studies include descriptive image/video demonstrations when published. The sitemap lists all public project and writing pages. Administrative and API routes are not public portfolio content.",
    "",
    `Machine-readable full context: ${origin}/llms-full.txt`,
    `- [Full project and biography context](${origin}/llms-full.txt)`,
    "",
    `GitHub: ${profile.githubUrl}`,
  ];

  setHeader(event, "content-type", "text/plain; charset=utf-8");
  return `${lines.join("\n")}\n`;
});
