import { adminWritingPost } from "../../../utils/writing.js";

export default defineEventHandler(async (event) => {
  const post = await prisma.writingPost.findUnique({
    where: { id: getRouterParam(event, "id") },
  });
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: "Writing post not found." });
  }
  return { post: adminWritingPost(post) };
});
