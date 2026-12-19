import { publicData } from "../../utils/public-data.js";
import { publicProject, publicResearch} from "../../utils/seo.js";

export default defineEventHandler(async () => {
  const {
    profile,
    seo,
    origin,
    projects,
    research,
    writing,
    tools,
    experiences,
    metrics,
    marqueeItems,
    sectionSettings,
  } = await publicData();

  const publicProjects = projects.map((project) => publicProject(project, origin));
  const featured = publicProjects.filter((project) => project.featured);
  const featuredProjects = (featured.length ? featured : publicProjects).slice(0, 3);

  return {
    profile: publicProfile(profile),
    projects: publicProjects,
    featuredProjects,
    research: (research || []).slice(0, 3).map((entry) => publicResearch(entry, origin)),
    writing: writing.slice(0, 3).map((post) => publicWritingSummary(post, origin)),
    tools,
    experiences,
    metrics: metrics || [],
    marqueeItems: marqueeItems || [],
    sectionSettings,
    seo: homeMeta({ profile, seo, origin }),
  };
});
