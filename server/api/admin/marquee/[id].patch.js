import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";
import { parseMarqueeItem } from "../../../utils/validators.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.marqueeItem.findUnique({ where: { id } });
  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: "Marquee item not found.",
    });
  }

  const parsed = parseMarqueeItem(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  const marqueeItem = await prisma.marqueeItem.update({
    where: { id },
    data: {
      ...parsed.data,
      isActive: Boolean(parsed.data.category && parsed.data.isActive),
    },
  });
  invalidatePublicData();
  return { marqueeItem };
});
