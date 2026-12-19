import { publicData } from "../../../utils/public-data.js";

export default defineEventHandler(async () => {
  const { profile, seo, origin, writing } = await publicData();
  return {
    posts: writing.map((post) => publicWritingSummary(post, origin)),
    seo: writingIndexMeta({ profile, seo, writing, origin }),
  };
});
