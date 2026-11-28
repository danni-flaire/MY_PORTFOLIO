export default defineEventHandler(async () => {
  const { profile, seo, origin } = await loadContent();
  const [projects, tools, experiences] = await Promise.all([
    prisma.project.findMany({ where: { published: true }, orderBy: publishedOrder }),
    prisma.tool.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }),
    prisma.experience.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }),
  ]);
  return {
    profile: publicProfile(profile),
    projects: projects.map((project) => publicProject(project, origin)),
    tools,
    experiences,
    seo: homeMeta({ profile, seo, origin }),
  };
});
