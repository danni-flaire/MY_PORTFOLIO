export default defineEventHandler(async () => {
  const tools = await prisma.tool.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] });
  return { tools };
});
