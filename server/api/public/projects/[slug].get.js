import { seedContent, hasConfiguredDatabase } from "../../../utils/seed-content.js";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");
  if (!hasConfiguredDatabase()) {
    const { profile, seo } = seedContent;
    const origin = siteOrigin(seo);
    const published = seedContent.projects.filter((project) => project.published);
    const project = published.find((item) => item.slug === slug);
    if (!project) {
      throw createError({ statusCode: 404, statusMessage: "Project not found." });
    }
    const related = published
      .filter((item) => item.slug !== slug)
      .sort((a, b) => Number(b.featured) - Number(a.featured))
      .slice(0, 3);
    return {
      profile: publicProfile(profile),
      project: publicProject(project, origin),
      related: related.map((item) => publicProject(item, origin)),
      seo: projectMeta({ project, profile, seo, origin }),
    };
  }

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
