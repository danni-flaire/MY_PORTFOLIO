import { publicData } from "../../../utils/public-data.js";
import { publicResearch, researchIndexMeta } from "../../../utils/seo.js";
export default defineEventHandler(async () => {
  const { profile, seo, origin, research } = await publicData();
  return {
    research: research.map((entry) => publicResearch(entry, origin)),
    seo: researchIndexMeta({ profile, seo, research, origin }),
  };
});
