import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.marqueeItem.findUnique({ where: { id } });
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Marquee item not found." });
  }

  await prisma.marqueeItem.delete({ where: { id } });
  const remaining = await prisma.marqueeItem.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  await prisma.$transaction(
    remaining.map((item, index) =>
      prisma.marqueeItem.update({
        where: { id: item.id },
        data: { displayOrder: index },
      })
    )
  );

  invalidatePublicData();
  return { ok: true };
});
