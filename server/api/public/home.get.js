import { publicData } from "../../utils/public-data.js";

export default defineEventHandler(async () => {
  const {
    profile,
    seo,
    origin,
    projects,
    tools,
    experiences,
    metrics,
    marqueeItems,
    sectionSettings,
  } = await publicData();
  return {
    profile: publicProfile(profile),
    projects: projects.map((project) => publicProject(project, origin)),
    tools,
    experiences,
    metrics: metrics || [],
    marqueeItems: marqueeItems || [],
    sectionSettings,
    seo: homeMeta({ profile, seo, origin }),
  };
});
