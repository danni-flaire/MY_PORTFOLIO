import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";
import { parseReorder } from "../../../utils/validators.js";

export default defineEventHandler(async (event) => {
  const parsed = parseReorder(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  const items = await prisma.marqueeItem.findMany({ select: { id: true } });
  const known = new Set(items.map((item) => item.id));

  if (
    parsed.data.ids.length !== items.length ||
    parsed.data.ids.some((id) => !known.has(id))
  ) {
    invalid({ ids: "Reorder the full marquee item list." });
  }

  await prisma.$transaction(
    parsed.data.ids.map((id, index) =>
      prisma.marqueeItem.update({
        where: { id },
        data: { displayOrder: index },
      }),
    ),
  );

  invalidatePublicData();
  return { ok: true };
});
