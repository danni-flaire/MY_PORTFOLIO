export default defineEventHandler(async () => {
  const { profile, seo, origin } = await loadContent();
  const [projects, tools] = await Promise.all([
    prisma.project.findMany({ where: { published: true }, orderBy: publishedOrder }),
    prisma.tool.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }),
  ]);
  return {
    profile: publicProfile(profile),
    projects: projects.map((project) => publicProject(project, origin)),
    tools,
    seo: homeMeta({ profile, seo, origin }),
  };
});
