import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.metric.findUnique({ where: { id } });
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Metric not found." });
  }

  await prisma.metric.delete({ where: { id } });
  const remaining = await prisma.metric.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  await prisma.$transaction(
    remaining.map((item, index) =>
      prisma.metric.update({
        where: { id: item.id },
        data: { displayOrder: index },
      }),
    ),
  );

  invalidatePublicData();
  return { ok: true };
});
