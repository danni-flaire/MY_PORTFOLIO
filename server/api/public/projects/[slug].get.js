import { publicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");
  const { profile, seo, origin, projects } = await publicData();

  const project = projects.find((item) => item.slug === slug);
  if (!project) {
    throw createError({ statusCode: 404, statusMessage: "Project not found." });
  }

  // `projects` arrives in the same featured/updated order as the related query
  // used to use, so the first three siblings are the related set.
  const related = projects
    .filter((item) => item.id !== project.id)
    .slice(0, 3);

  return {
    profile: publicProfile(profile),
    project: publicProject(project, origin),
    related: related.map((item) => publicProject(item, origin)),
    seo: projectMeta({ project, profile, seo, origin }),
  };
});
