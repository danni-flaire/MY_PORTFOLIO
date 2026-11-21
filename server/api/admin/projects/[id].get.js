export default defineEventHandler(async (event) => {
  const project = await prisma.project.findUnique({ where: { id: getRouterParam(event, "id") } });
  if (!project) throw createError({ statusCode: 404, statusMessage: "Project not found." });
  return { project };
});
