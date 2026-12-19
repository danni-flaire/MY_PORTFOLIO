import { publicData } from "../../../utils/public-data.js";
import { publicResearch, researchMeta } from "../../../utils/seo.js";
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");
  const { profile, seo, origin, research } = await publicData();
  const entry = research.find((item) => item.slug === slug);
  if (!entry) {
    throw createError({ statusCode: 404, statusMessage: "Research entry not found." });
  }
  const related = research.filter((item) => item.slug !== slug).slice(0, 2);
  return {
    research: publicResearch(entry, origin),
    related: related.map((item) => publicResearch(item, origin)),
    seo: researchMeta({ entry, profile, seo, origin }),
  };
});
