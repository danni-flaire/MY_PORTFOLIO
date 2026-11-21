export default defineEventHandler(async (event) => {
  const parsed = parseTool(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const count = await prisma.tool.count();
  const tool = await prisma.tool.create({ data: { ...parsed.data, displayOrder: count } });
  return { tool };
});
