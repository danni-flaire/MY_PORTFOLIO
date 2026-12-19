import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const parsed = parseReorder(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const tools = await prisma.tool.findMany({ select: { id: true } });
  const known = new Set(tools.map((tool) => tool.id));
  if (parsed.data.ids.length !== tools.length || parsed.data.ids.some((id) => !known.has(id))) {
    invalid({ ids: "Reorder the full tool list." });
  }
  await prisma.$transaction(
    parsed.data.ids.map((id, index) => prisma.tool.update({ where: { id }, data: { displayOrder: index } })),
  );
  invalidatePublicData();
  return { ok: true };
});
