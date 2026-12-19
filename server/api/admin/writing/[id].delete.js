import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.writingPost.findUnique({ where: { id } });
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Writing post not found." });
  }
  await prisma.writingPost.delete({ where: { id } });
  invalidatePublicData();
  return { ok: true };
});
