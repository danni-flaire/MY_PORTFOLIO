import { adminWritingPost } from "../../../utils/writing.js";

export default defineEventHandler(async () => {
  const posts = await prisma.writingPost.findMany({
    orderBy: [{ updatedAt: "desc" }],
  });
  return { posts: posts.map((post) => adminWritingPost(post)) };
});
