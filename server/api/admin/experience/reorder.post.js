import { prisma } from "../../../utils/prisma.js";
import { parseReorder } from "../../../utils/validators.js";
import { invalid } from "../../../utils/projects.js";
import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const parsed = parseReorder(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  const items = await prisma.experience.findMany({ select: { id: true } });
  const known = new Set(items.map((i) => i.id));
  if (parsed.data.ids.length !== items.length || parsed.data.ids.some((id) => !known.has(id))) {
    invalid({ ids: "Reorder the full experience list." });
  }

  await prisma.$transaction(
    parsed.data.ids.map((id, index) =>
      prisma.experience.update({ where: { id }, data: { displayOrder: index } }),
    ),
  );

  invalidatePublicData();
  return { ok: true };
});
