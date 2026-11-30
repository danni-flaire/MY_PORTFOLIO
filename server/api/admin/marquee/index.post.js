import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";
import { parseMarqueeItem } from "../../../utils/validators.js";

export default defineEventHandler(async (event) => {
  const parsed = parseMarqueeItem(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  const count = await prisma.marqueeItem.count();
  const marqueeItem = await prisma.marqueeItem.create({
    data: {
      ...parsed.data,
      isActive: Boolean(parsed.data.category && parsed.data.isActive),
      displayOrder: count,
    },
  });
  invalidatePublicData();
  return { marqueeItem };
});
