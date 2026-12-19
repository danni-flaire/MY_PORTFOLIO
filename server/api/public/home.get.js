import { publicData } from "../../utils/public-data.js";

export default defineEventHandler(async () => {
  const {
    profile,
    seo,
    origin,
    projects,
    writing,
    tools,
    experiences,
    metrics,
    marqueeItems,
    sectionSettings,
  } = await publicData();
  return {
    profile: publicProfile(profile),
    projects: projects.map((project) => publicProject(project, origin)),
    writing: writing.slice(0, 3).map((post) => publicWritingSummary(post, origin)),
    tools,
    experiences,
    metrics: metrics || [],
    marqueeItems: marqueeItems || [],
    sectionSettings,
    seo: homeMeta({ profile, seo, origin }),
  };
});
