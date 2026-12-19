import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const parsed = parseTool(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const count = await prisma.tool.count();
  const tool = await prisma.tool.create({ data: { ...parsed.data, displayOrder: count } });
  invalidatePublicData();
  return { tool };
});
