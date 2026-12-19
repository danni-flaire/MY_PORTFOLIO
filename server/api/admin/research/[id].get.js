export default defineEventHandler(async (event) => {
  const research = await prisma.research.findUnique({
    where: { id: getRouterParam(event, "id") },
  });
  if (!research) throw createError({ statusCode: 404, statusMessage: "Research entry not found." });
  return { research };
});
