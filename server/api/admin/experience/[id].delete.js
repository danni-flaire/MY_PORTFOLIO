import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.experience.findUnique({ where: { id } });
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Experience entry not found." });
  }

  await prisma.experience.delete({ where: { id } });

  const remaining = await prisma.experience.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  await prisma.$transaction(
    remaining.map((exp, index) =>
      prisma.experience.update({ where: { id: exp.id }, data: { displayOrder: index } }),
    ),
  );

  invalidatePublicData();
  return { ok: true };
});
