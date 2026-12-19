import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) throw createError({ statusCode: 404, statusMessage: "Project not found." });
  await prisma.project.delete({ where: { id } });
  invalidatePublicData();
  return { ok: true };
});
