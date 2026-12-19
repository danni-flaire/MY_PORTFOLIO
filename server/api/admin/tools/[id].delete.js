import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.tool.findUnique({ where: { id } });
  if (!existing) throw createError({ statusCode: 404, statusMessage: "Tool not found." });
  await prisma.tool.delete({ where: { id } });
  const remaining = await prisma.tool.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] });
  await prisma.$transaction(
    remaining.map((tool, index) => prisma.tool.update({ where: { id: tool.id }, data: { displayOrder: index } })),
  );
  invalidatePublicData();
  return { ok: true };
});
