import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.tool.findUnique({ where: { id } });
  if (!existing) throw createError({ statusCode: 404, statusMessage: "Tool not found." });
  const parsed = parseTool(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const tool = await prisma.tool.update({ where: { id }, data: parsed.data });
  invalidatePublicData();
  return { tool };
});
