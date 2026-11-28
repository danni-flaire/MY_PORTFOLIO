export default defineEventHandler(async () => {
  const [projects, completed, inProgress, tools, featured, experiences] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: "COMPLETED" } }),
    prisma.project.count({ where: { status: "IN_PROGRESS" } }),
    prisma.tool.count(),
    prisma.project.count({ where: { featured: true } }),
    prisma.experience.count(),
  ]);
  return { projects, completed, inProgress, tools, featured, experiences };
});
