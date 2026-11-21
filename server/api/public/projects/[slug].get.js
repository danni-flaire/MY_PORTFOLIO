export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");
  const { profile, seo, origin } = await loadContent();
  const project = await prisma.project.findFirst({ where: { slug, published: true } });
  if (!project) {
    throw createError({ statusCode: 404, statusMessage: "Project not found." });
  }
  const related = await prisma.project.findMany({
    where: { published: true, id: { not: project.id } },
    orderBy: publishedOrder,
    take: 3,
  });
  return {
    profile: publicProfile(profile),
    project: publicProject(project, origin),
    related: related.map((item) => publicProject(item, origin)),
    seo: projectMeta({ project, profile, seo, origin }),
  };
});
