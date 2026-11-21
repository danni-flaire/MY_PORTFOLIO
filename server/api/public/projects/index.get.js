export default defineEventHandler(async () => {
  const { profile, seo, origin } = await loadContent();
  const projects = await prisma.project.findMany({ where: { published: true }, orderBy: publishedOrder });
  return {
    profile: publicProfile(profile),
    projects: projects.map((project) => publicProject(project, origin)),
    seo: projectsMeta({ profile, seo, projects, origin }),
  };
});
