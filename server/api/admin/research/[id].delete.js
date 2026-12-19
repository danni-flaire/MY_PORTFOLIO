import { invalidatePublicData } from "../../../utils/public-data.js";
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.research.findUnique({ where: { id } });
  if (!existing) throw createError({ statusCode: 404, statusMessage: "Research entry not found." });
  await prisma.research.delete({ where: { id } });
  invalidatePublicData();
  return { ok: true };
});
