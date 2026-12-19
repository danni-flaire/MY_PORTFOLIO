import { publicData } from "../../../utils/public-data.js";
import { publicWritingWhere } from "../../../utils/writing.js";

export default defineEventHandler(async (event) => {
  const { profile, seo, origin, fromSnapshot } = await publicData();
  if (fromSnapshot) {
    throw createError({ statusCode: 404, statusMessage: "Writing not found." });
  }
  const post = await prisma.writingPost.findFirst({
    where: {
      slug: getRouterParam(event, "slug"),
      ...publicWritingWhere(),
    },
  });
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: "Writing not found." });
  }
  const publicPost = publicWritingPost(post, origin);
  return {
    post: publicPost,
    profile: publicProfile(profile),
    seo: writingMeta({ post: publicPost, profile, seo, origin }),
  };
});
